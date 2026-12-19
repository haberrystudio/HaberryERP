import {transaction} from '../shared/database'
import {randomUUID} from 'node:crypto'
import { Controller, Get, Post, Patch, Param, Req, ForbiddenException, BadRequestException, ConflictException, NotFoundException, Injectable } from '@nestjs/common'
import { Request } from 'express'
import {Member} from '../shared/database'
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
    return db.payslip.find({workspaceId:m.workspaceId,...(manager?{}:{memberId:m.id,status:{$ne:'Draft'}})}).sort({month:-1,_id:1})
  }
  async prepare(m:Member,input:unknown){
    if(!['owner','hr'].includes(m.role))throw new ForbiddenException()
    const data=parse(draft,input)
    const net=data.base+data.allowances+data.bonus-data.deductions
    if(net<=0||net>2147483647)throw new BadRequestException('Invalid net pay')
    const workspaceId=m.workspaceId
    return unique(transaction(async ()=>{
      const employee=await db.member.findOne({_id:data.memberId,workspaceId})
      if(!employee)throw new NotFoundException()
      const row=await db.payslip.create({...data,workspaceId,net,email:employee.email,status:'Draft',preparedBy:m.id})
      await db.event.create({workspaceId,actor:m.id,entry:row.id,action:'Payroll drafted'})
      return row
    }))
  }
  rates(m:Member){
    if(!['owner','hr'].includes(m.role))throw new ForbiddenException()
    return db.salaryRate.find({workspaceId:m.workspaceId}).sort({effective:-1})
  }

  async revise(m:Member,input:unknown){
    if(!['owner','hr'].includes(m.role))throw new ForbiddenException()
    const data=parse(draft.omit({bonus:true,month:true}).extend({effective:draft.shape.month}).strict(),input)
    const workspaceId=m.workspaceId
    if(data.deductions>=data.base+data.allowances)throw new BadRequestException('Invalid salary')
    if(!await db.member.findOne({workspaceId,_id:data.memberId,enabled:true}))throw new NotFoundException()
    return unique(transaction(async ()=>{
      const rate=await db.salaryRate.create({workspaceId,...data})
      await db.event.create({workspaceId,actor:m.id,entry:rate.id,action:'Salary rate added'})
      return rate
    }))
  }

  async generate(m:Member,input:unknown){
    if(!['owner','hr'].includes(m.role))throw new ForbiddenException()
    const {month}=parse(draft.pick({month:true}).strict(),input)
    const workspaceId=m.workspaceId
    return unique(transaction(async ()=>{
      const employees=await db.member.find({workspaceId,enabled:true},'email')
      const rates=await db.salaryRate.aggregate<{memberId:string,base:number,allowances:number,deductions:number}>([{$match:{workspaceId,effective:{$lte:month}}},{$sort:{effective:-1}},{$group:{_id:'$memberId',rate:{$first:'$$ROOT'}}},{$replaceWith:'$rate'}])
      const existing=await db.payslip.find({workspaceId,month,status:{$ne:'Cancelled'}},'memberId')
      const skip=new Set(existing.map(x=>x.memberId))
      const accounts=new Map(employees.map(x=>[x.id,x.email]))
      const rows=rates.filter(r=>accounts.has(r.memberId)&&!skip.has(r.memberId)).map(({memberId,base,allowances,deductions})=>({
        workspaceId,memberId,base,allowances,deductions,bonus:0,month,preparedBy:m.id,
        email:accounts.get(memberId)!,net:base+allowances-deductions,status:'Draft'
      }))
      if(!rows.length)return {created:0}
      const created=rows.map(row=>({...row,_id:randomUUID()}))
      await db.payslip.insertMany(created)
      await db.event.insertMany(created.map(r=>({workspaceId,actor:m.id,entry:r._id,action:'Payroll drafted from rates'})))
      return {created:created.length}
    }))
  }

  async advance(m:Member,id:string,input:unknown){
    const {status,reference}=parse(z.object({status:z.enum(['Approved','Paid','Cancelled']),reference:z.string().trim().min(1).max(100).optional()}).strict(),input)
    const paid=status==='Paid'
    if(m.role!=='owner'&&!(paid&&m.role==='finance')&&!(status==='Cancelled'&&m.role==='hr'))throw new ForbiddenException()
    if(paid&&!reference)throw new BadRequestException('Supply payment reference')
    const workspaceId=m.workspaceId
    return unique(transaction(async ()=>{
      const result=await db.payslip.updateOne({_id:id,workspaceId,status:paid?'Approved':'Draft'},{status,...(paid?{reference,paidAt:new Date()}: {})})
      if(!result.matchedCount)throw new ConflictException('Invalid payroll transition')
      await db.event.create({workspaceId,actor:m.id,entry:id,action:'Payroll '+status})
      return db.payslip.findById(id).orFail()
    }))
  }
}
