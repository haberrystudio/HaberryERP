import {randomUUID} from 'node:crypto'
import { Controller, Get, Post, Patch, Param, Req, ForbiddenException, BadRequestException, ConflictException, NotFoundException, Injectable } from '@nestjs/common'
import { Request } from 'express'
import { Member } from '@prisma/client'
import { z } from 'zod'
import { db, user, parse, unique } from '../shared/platform'

const amount=z.number().int().min(0).max(1000000000)
const draft=z.object({
 memberId:z.string().uuid(), month:z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
 base:amount.min(1),allowances:amount.default(0),bonus:amount.default(0),deductions:amount.default(0)
}).strict()
@Injectable()
export class PayrollService {
  list(m:Member){
    const manager=['owner','hr','finance'].includes(m.role)
    return db.payslip.findMany({where:{workspaceId:m.workspaceId,...(manager?{}:{memberId:m.id,status:{not:'Draft'}})},orderBy:[{month:'desc'},{id:'asc'}]})
  }
  async prepare(m:Member,input:unknown){
    if(!['owner','hr'].includes(m.role))throw new ForbiddenException()
    const data=parse(draft,input)
    const net=data.base+data.allowances+data.bonus-data.deductions
    if(net<=0||net>2147483647)throw new BadRequestException('Invalid net pay')
    const workspaceId=m.workspaceId
    return unique(db.$transaction(async tx=>{
      const employee=await tx.member.findFirst({where:{id:data.memberId,workspaceId}})
      if(!employee)throw new NotFoundException()
      const row=await tx.payslip.create({data:{...data,workspaceId,net,email:employee.email,status:'Draft',preparedBy:m.id}})
      await tx.event.create({data:{workspaceId,actor:m.id,entry:row.id,action:'Payroll drafted'}})
      return row
    }))
  }
  rates(m:Member){
    if(!['owner','hr'].includes(m.role))throw new ForbiddenException()
    return db.salaryRate.findMany({where:{workspaceId:m.workspaceId},orderBy:{effective:'desc'}})
  }

  async revise(m:Member,input:unknown){
    if(!['owner','hr'].includes(m.role))throw new ForbiddenException()
    const data=parse(draft.omit({bonus:true,month:true}).extend({effective:draft.shape.month}).strict(),input)
    const workspaceId=m.workspaceId
    if(data.deductions>=data.base+data.allowances)throw new BadRequestException('Invalid salary')
    if(!await db.member.findFirst({where:{workspaceId,id:data.memberId,enabled:true}}))throw new NotFoundException()
    return unique(db.$transaction(async tx=>{
      const rate=await tx.salaryRate.create({data:{workspaceId,...data}})
      await tx.event.create({data:{workspaceId,actor:m.id,entry:rate.id,action:'Salary rate added'}})
      return rate
    }))
  }

  async generate(m:Member,input:unknown){
    if(!['owner','hr'].includes(m.role))throw new ForbiddenException()
    const {month}=parse(draft.pick({month:true}).strict(),input)
    const workspaceId=m.workspaceId
    return unique(db.$transaction(async tx=>{
      const employees=await tx.member.findMany({where:{workspaceId,enabled:true},select:{id:true,email:true}})
      const rates=await tx.salaryRate.findMany({where:{workspaceId,effective:{lte:month}},orderBy:{effective:'desc'},distinct:['memberId']})
      const existing=await tx.payslip.findMany({where:{workspaceId,month,status:{not:'Cancelled'}},select:{memberId:true}})
      const skip=new Set(existing.map(x=>x.memberId))
      const accounts=new Map(employees.map(x=>[x.id,x.email]))
      const rows=rates.filter(r=>accounts.has(r.memberId)&&!skip.has(r.memberId)).map(({memberId,base,allowances,deductions})=>({
        workspaceId,memberId,base,allowances,deductions,bonus:0,month,preparedBy:m.id,
        email:accounts.get(memberId)!,net:base+allowances-deductions,status:'Draft'
      }))
      if(!rows.length)return {created:0}
      const created=rows.map(row=>({...row,id:randomUUID()}))
      await tx.payslip.createMany({data:created})
      await tx.event.createMany({data:created.map(r=>({workspaceId,actor:m.id,entry:r.id,action:'Payroll drafted from rates'}))})
      return {created:created.length}
    }))
  }

  async advance(m:Member,id:string,input:unknown){
    const {status,reference}=parse(z.object({status:z.enum(['Approved','Paid','Cancelled']),reference:z.string().trim().min(1).max(100).optional()}).strict(),input)
    const paid=status==='Paid'
    if(m.role!=='owner'&&!(paid&&m.role==='finance')&&!(status==='Cancelled'&&m.role==='hr'))throw new ForbiddenException()
    if(paid&&!reference)throw new BadRequestException('Supply payment reference')
    const workspaceId=m.workspaceId
    return unique(db.$transaction(async tx=>{
      const result=await tx.payslip.updateMany({where:{id,workspaceId,status:paid?'Approved':'Draft'},data:{status,...(paid?{reference,paidAt:new Date()}: {})}})
      if(!result.count)throw new ConflictException('Invalid payroll transition')
      await tx.event.create({data:{workspaceId,actor:m.id,entry:id,action:'Payroll '+status}})
      return tx.payslip.findUniqueOrThrow({where:{id}})
    }))
  }
}
