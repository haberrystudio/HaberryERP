import {Controller,Get,Post,Patch,Param,Req,Module,ForbiddenException,BadRequestException,ConflictException,NotFoundException,Injectable} from '@nestjs/common'
import {Request} from 'express'
import {Member} from '@prisma/client'
import {z} from 'zod'
import {db,user,parse,unique} from '../shared/platform'

const amount=z.number().int().min(0).max(1000000000)
const draft=z.object({
 memberId:z.string().uuid(), month:z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
 base:amount.min(1),allowances:amount.default(0),bonus:amount.default(0),deductions:amount.default(0)
}).strict()
@Injectable()
class PayrollService {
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
@Controller('api/payroll')
class PayrollController {
  constructor(private readonly service:PayrollService){}
  @Get() async list(@Req() req:Request){return this.service.list(await user(req))}
  @Post() async draft(@Req() req:Request){return this.service.prepare(await user(req),req.body)}
  @Patch(':id') async update(@Req() req:Request,@Param('id') id:string){return this.service.advance(await user(req),id,req.body)}
}
@Module({providers:[PayrollService],controllers:[PayrollController]})
export class PayrollModule {}
