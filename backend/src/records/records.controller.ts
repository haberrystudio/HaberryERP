import {transaction} from '../shared/database'
import {documentFields,indexed} from '../shared/documents'
import {items,total} from '../finance/billing'
import { manages } from '../shared/permissions'
import { BadRequestException, ConflictException, Controller, ForbiddenException, Get, NotFoundException, Param, Patch, Post, Req } from '@nestjs/common'
import {Member} from '../shared/database'
import { Request } from 'express'
import { z } from 'zod'
import { db, user, owner, parse, unique, title } from '../shared/platform'
import { flows, parents, required, moneyKinds, write, validate, nextStates } from '../catalog'
import { scope } from './access'

const attributes=z.record(z.string().trim().max(500)).default({})
async function checkFields(workspaceId:string,kind:string,values:Record<string,string>){
  validate(kind,values)
  for(const key of ['account','assignee','custodian']){
    if(values[key]&&!await db.member.findOne({workspaceId,_id:values[key]}))throw new BadRequestException('Invalid member')
  }
}
const entry = z.object({
  lines:items.optional(), attributes, title, details:z.string().trim().max(2000).default(''),
  amount:z.number().int().min(0).max(2147483647).default(0),
  parentId:z.string().uuid().optional()
}).strict();

@Controller('api')
export class RecordsController {
  @Get('entries/:kind')
  async list(@Req() req:Request,@Param('kind') kind:string){
    const m=await user(req)
    const {q,status,parentId}=parse(z.object({q:z.string().trim().max(120).optional(),status:title.optional(),parentId:z.string().uuid().optional()}),req.query)
    const where={...scope(m,kind),...(status?{status}:{}),...(parentId?{parentId}:{}),...(q?{title:new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i')}:{})}
    const page=parse(z.coerce.number().int().min(1).max(100000),req.query.page??1);
    const [items,total]=await transaction(async ()=>[
      await db.entry.find(where).sort({created:-1,_id:-1}).limit(50).skip((page-1)*50),
      await db.entry.countDocuments(where)
    ] as const);
    return {items,total,page};
  }

  @Post('entries/:kind')
  async create(@Req() req:Request,@Param('kind') kind:string){
    const m=await user(req), {workspaceId}=scope(m,kind);
    if(!manages(m.role,kind)&&!write.includes(kind)) throw new ForbiddenException();
    const input=parse(entry,req.body);
    if(input.lines){
      if(!['invoice','estimate'].includes(kind))throw new BadRequestException('Unexpected line items')
      const amount=total(input.lines)
      if(req.body.amount!==undefined&&input.amount!==amount)throw new BadRequestException('Incorrect invoice total')
      input.amount=amount
    }
    if(moneyKinds.includes(kind)!==(input.amount>0)) throw new BadRequestException('Only financial entries require positive paise');
    if(kind==='task'&&m.role!=='owner')input.attributes.assignee=m.id
    await checkFields(workspaceId,kind,input.attributes)
    if(required.includes(kind)&&!input.parentId) throw new BadRequestException('Select a parent record');
    if(input.parentId && (!parents[kind]||!await db.entry.findOne({_id:input.parentId,workspaceId,kind:parents[kind]})))
      throw new BadRequestException('Invalid parent');
    return unique(transaction(async ()=>{
      const row=await db.entry.create({...input,...indexed(kind,input.attributes),...await documentFields(workspaceId,kind,input.parentId),workspaceId,kind,authorId:m.id,status:flows[kind][0]});
      if(kind==='product'&&Number(input.attributes.quantity)>0){
        const balance=Number(input.attributes.quantity)
        await db.stockMove.create({workspaceId,actor:m.id,productId:row.id,balance,delta:balance,reason:'Opening stock',reference:'initial-'+row.id})
      }
      await db.event.create({workspaceId,actor:m.id,entry:row.id,action:kind+' created'});
      return row;
    }));
  }

  @Patch('entries/:kind/:id')
  async change(@Req() req:Request,@Param('kind') kind:string,@Param('id') id:string){
    const m=await user(req), where=scope(m,kind);
    if(!manages(m.role,kind)&&!['task'].includes(kind)) throw new ForbiddenException();
    const {status}=parse(z.object({status:title}).strict(),req.body);
    return unique(transaction(async ()=>{
      const row=await db.entry.findOne({...where,_id:id});
      if(!row) throw new NotFoundException();
      if(kind==='task'&&m.role!=='owner'&&(row.attributes as any).assignee!==m.id)throw new ForbiddenException()
      if(['leave','timesheet'].includes(kind)&&m.role==='hr'&&row.authorId===m.id)throw new ForbiddenException()
      if(kind==='leave'&&status==='Approved'){
        await db.member.updateOne({_id:row.authorId},{$inc:{lockVersion:1}})
        const {start,end}=row.attributes as Record<string,string>
        if(!start||!end)throw new BadRequestException('Leave dates required')
        const conflict=await db.entry.findOne({workspaceId:m.workspaceId,kind,authorId:row.authorId,status:'Approved',
          leaveStart:{$lte:end},leaveEnd:{$gte:start}})
        if(conflict)throw new ConflictException('Leave dates overlap an existing approval')
      }
      if(!nextStates(kind,row.status).includes(status)) throw new BadRequestException('Invalid transition');
      const updated=new Date()
      const result=await db.entry.updateOne({_id:id,...where,revision:row.revision},{status,updated,$inc:{revision:1}});
      if(!result.matchedCount) throw new ConflictException('Refresh and retry');
      await db.event.create({workspaceId:m.workspaceId,actor:m.id,entry:id,action:kind+' '+row.status+' → '+status});
      return db.entry.findById(id).orFail();
    }));
  }

  @Patch('entries/:kind/:id/content')
  async edit(@Req() req:Request,@Param('kind') kind:string,@Param('id') id:string){
    const m=await user(req),where=scope(m,kind)
    if(!manages(m.role,kind)&&kind!=='task')throw new ForbiddenException()
    if(['timesheet','leave','income','expense','comment'].includes(kind))throw new ForbiddenException()
    const input=parse(z.object({revision:z.number().int().nonnegative(),title,details:z.string().max(2000),attributes}),req.body)
    await checkFields(m.workspaceId,kind,input.attributes)
    return transaction(async ()=>{
      const row=await db.entry.findOne({...where,_id:id})
      if(!row)throw new NotFoundException()
      if(kind==='task'&&m.role!=='owner'&&((row.attributes as any).assignee!==m.id||input.attributes.assignee!==m.id))throw new ForbiddenException()
      if(kind==='product'){
        const quantity=(row.attributes as Record<string,string>).quantity??'0'
        if(input.attributes.quantity!==undefined&&input.attributes.quantity!==quantity)throw new BadRequestException('Use a stock movement')
        input.attributes.quantity=quantity
      }
      if(row.convertedId)throw new ConflictException('Already converted')
      if(moneyKinds.includes(kind)&&row.status!=='Draft')throw new ForbiddenException()
      const {revision,...values}=input
      const result=await db.entry.updateOne({...where,_id:id,revision},{...values,...indexed(kind,values.attributes),$inc:{revision:1}})
      if(!result.matchedCount)throw new ConflictException('Refresh before editing')
      await db.event.create({workspaceId:m.workspaceId,actor:m.id,entry:id,action:kind+' edited'})
      return db.entry.findById(id).orFail()
    })
  }


}
