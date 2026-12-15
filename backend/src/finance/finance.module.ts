import { Controller, Module, Get, Post, Param, Req, ForbiddenException, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common'
import {Request} from 'express'
import {z} from 'zod'
import {db,user,parse,title,unique} from '../shared/platform'

@Controller('api/finance')
class FinanceController {
  @Get('trial-balance')
  async balance(@Req() req:Request){
    const m=await user(req),workspaceId=m.workspaceId
    if(!['owner','finance'].includes(m.role))throw new ForbiddenException()
    const [invoices,other,expenses,approved,paid]=await db.$transaction([
      db.entry.aggregate({where:{workspaceId,kind:'invoice',status:{in:['Sent','Paid']}},_sum:{amount:true,received:true}}),
      db.entry.aggregate({where:{workspaceId,kind:'income'},_sum:{amount:true}}),
      db.entry.aggregate({where:{workspaceId,kind:'expense'},_sum:{amount:true}}),
      db.payslip.aggregate({where:{workspaceId,status:{in:['Approved','Paid']}},_sum:{base:true,allowances:true,bonus:true,deductions:true,net:true}}),
      db.payslip.aggregate({where:{workspaceId,status:'Paid'},_sum:{net:true}})
    ],{isolationLevel:'RepeatableRead'})
    const sales=invoices._sum.amount??0, receipts=invoices._sum.received??0
    const income=other._sum.amount??0,cost=expenses._sum.amount??0,wages=paid._sum.net??0
    const payroll=approved._sum.net??0,held=approved._sum.deductions??0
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
    return db.receipt.findMany({where:{workspaceId:m.workspaceId},orderBy:{created:'desc'}})
  }
  @Post('invoices/:id/receipts')
  async receive(@Req() req:Request,@Param('id') id:string){
    const m=await user(req),workspaceId=m.workspaceId
    if(!['owner','finance'].includes(m.role))throw new ForbiddenException()
    const {reference,amount}=parse(z.object({reference:title,amount:z.number().int().positive().max(2147483647)}).strict(),req.body)
    return unique(db.$transaction(async tx=>{
      const row=await tx.entry.findFirst({where:{id,workspaceId,kind:'invoice'}})
      if(!row)throw new NotFoundException()
      const received=row.received+amount
      if(row.status!=='Sent'||received>row.amount)throw new BadRequestException('Check outstanding invoice balance')
      const changed=await tx.entry.updateMany({where:{id,workspaceId,revision:row.revision},data:{
        received,status:received===row.amount?'Paid':'Sent',revision:{increment:1}
      }})
      if(!changed.count)throw new ConflictException('Refresh invoice')
      const receipt=await tx.receipt.create({data:{workspaceId,invoiceId:id,reference,amount}})
      await tx.event.create({data:{workspaceId,entry:id,actor:m.id,action:'Receipt '+receipt.id}})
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
    const created={gte,lt}
    const [cash,sales,outstanding,costs,wages,employees]=await db.$transaction([
      db.receipt.aggregate({where:{workspaceId,created},_sum:{amount:true}}),
      db.entry.aggregate({where:{workspaceId,created,kind:'income'},_sum:{amount:true}}),
      db.entry.aggregate({where:{workspaceId,kind:'invoice',status:'Sent'},_sum:{amount:true,received:true}}),
      db.entry.aggregate({where:{workspaceId,created,kind:'expense'},_sum:{amount:true}}),
      db.payslip.aggregate({where:{workspaceId,status:'Paid',paidAt:created},_sum:{net:true}}),
      db.entry.count({where:{workspaceId,kind:'employee',status:'Active'}})
    ])
    const receipts=cash._sum.amount??0,income=sales._sum.amount??0,expenses=costs._sum.amount??0,payroll=wages._sum.net??0
    return {month,employees,receipts,income,expenses,payroll,net:receipts+income-expenses-payroll,
      outstanding:(outstanding._sum.amount??0)-(outstanding._sum.received??0)}
  }
}
@Module({controllers:[FinanceController]})
export class FinanceModule {}
