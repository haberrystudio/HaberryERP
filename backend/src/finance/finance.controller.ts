import {transaction} from '../shared/database'
import { Controller, Get, Post, Param, Req, ForbiddenException, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common'
import { Request } from 'express'
import { z } from 'zod'
import { db, user, parse, title, unique } from '../shared/platform'

@Controller('api/finance')
export class FinanceController {
  @Get('trial-balance')
  async balance(@Req() req:Request){
    const m=await user(req),workspaceId=m.workspaceId
    if(!['owner','finance'].includes(m.role))throw new ForbiddenException()
    const [invoices,other,expenses,approved,paid]=await transaction(async ()=>[
      (await db.entry.aggregate<Record<string,number>>([{$match:{workspaceId,kind:'invoice',status:{$in:['Sent','Paid']}}},{$group:{_id:null,amount:{$sum:'$amount'},received:{$sum:'$received'}}}]))[0]??{},
      (await db.entry.aggregate<Record<string,number>>([{$match:{workspaceId,kind:'income'}},{$group:{_id:null,amount:{$sum:'$amount'}}}]))[0]??{},
      (await db.entry.aggregate<Record<string,number>>([{$match:{workspaceId,kind:'expense'}},{$group:{_id:null,amount:{$sum:'$amount'}}}]))[0]??{},
      (await db.payslip.aggregate<Record<string,number>>([{$match:{workspaceId,status:{$in:['Approved','Paid']}}},{$group:{_id:null,base:{$sum:'$base'},allowances:{$sum:'$allowances'},bonus:{$sum:'$bonus'},deductions:{$sum:'$deductions'},net:{$sum:'$net'}}}]))[0]??{},
      (await db.payslip.aggregate<Record<string,number>>([{$match:{workspaceId,status:'Paid'}},{$group:{_id:null,net:{$sum:'$net'}}}]))[0]??{}
    ] as const)
    const sales=invoices.amount??0, receipts=invoices.received??0
    const income=other.amount??0,cost=expenses.amount??0,wages=paid.net??0
    const payroll=approved.net??0,held=approved.deductions??0
    const balances:Record<string,number>={
      Cash:receipts+income-cost-wages,Receivables:sales-receipts,
      'Salary payable':wages-payroll,'Deductions payable':-held,
      Sales:-sales,'Other income':-income,Expenses:cost,'Gross salaries':payroll+held
    }
    return Object.entries(balances).map(([account,value])=>({account,debit:Math.max(0,value),credit:Math.max(0,-value)}))
  }

  @Get('receipts')
  async receipts(@Req() req:Request){
    const m=await user(req)
    if(!['owner','finance'].includes(m.role))throw new ForbiddenException()
    return db.receipt.find({workspaceId:m.workspaceId}).sort({created:-1})
  }
  @Post('invoices/:id/receipts')
  async receive(@Req() req:Request,@Param('id') id:string){
    const m=await user(req),workspaceId=m.workspaceId
    if(!['owner','finance'].includes(m.role))throw new ForbiddenException()
    const {reference,amount}=parse(z.object({reference:title,amount:z.number().int().positive().max(2147483647)}).strict(),req.body)
    return unique(transaction(async ()=>{
      const row=await db.entry.findOne({_id:id,workspaceId,kind:'invoice'})
      if(!row)throw new NotFoundException()
      const received=row.received+amount
      if(row.status!=='Sent'||received>row.amount)throw new BadRequestException('Check outstanding invoice balance')
      const changed=await db.entry.updateOne({_id:id,workspaceId,revision:row.revision},{
        received,status:received===row.amount?'Paid':'Sent',$inc:{revision:1}
      })
      if(!changed.matchedCount)throw new ConflictException('Refresh invoice')
      const receipt=await db.receipt.create({workspaceId,invoiceId:id,reference,amount})
      await db.event.create({workspaceId,entry:id,actor:m.id,action:'Receipt '+receipt.id})
      return receipt
    }))
  }
  @Get('summary')
  async summary(@Req() req:Request){
    const m=await user(req),workspaceId=m.workspaceId
    if(!['owner','finance'].includes(m.role))throw new ForbiddenException()
    const month=parse(z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),req.query.month)
    const gte=new Date(month+'-01T00:00:00Z'),lt=new Date(gte)
    lt.setUTCMonth(lt.getUTCMonth()+1)
    const created={$gte:gte,$lt:lt}
    const [cash,sales,outstanding,costs,wages,employees]=await transaction(async ()=>[
      (await db.receipt.aggregate<Record<string,number>>([{$match:{workspaceId,created}},{$group:{_id:null,amount:{$sum:'$amount'}}}]))[0]??{},
      (await db.entry.aggregate<Record<string,number>>([{$match:{workspaceId,created,kind:'income'}},{$group:{_id:null,amount:{$sum:'$amount'}}}]))[0]??{},
      (await db.entry.aggregate<Record<string,number>>([{$match:{workspaceId,kind:'invoice',status:'Sent'}},{$group:{_id:null,amount:{$sum:'$amount'},received:{$sum:'$received'}}}]))[0]??{},
      (await db.entry.aggregate<Record<string,number>>([{$match:{workspaceId,created,kind:'expense'}},{$group:{_id:null,amount:{$sum:'$amount'}}}]))[0]??{},
      (await db.payslip.aggregate<Record<string,number>>([{$match:{workspaceId,status:'Paid',paidAt:created}},{$group:{_id:null,net:{$sum:'$net'}}}]))[0]??{},
      await db.entry.countDocuments({workspaceId,kind:'employee',status:'Active'})
    ] as const)
    const receipts=cash.amount??0,income=sales.amount??0,expenses=costs.amount??0,payroll=wages.net??0
    return {month,employees,receipts,income,expenses,payroll,net:receipts+income-expenses-payroll,
      outstanding:(outstanding.amount??0)-(outstanding.received??0)}
  }
}
