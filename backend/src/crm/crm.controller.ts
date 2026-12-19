import {transaction} from '../shared/database'
import {documentFields} from '../shared/documents'
import { Controller, Post, Param, Req, ForbiddenException, ConflictException, NotFoundException } from '@nestjs/common'
import { Request } from 'express'
import { db, user } from '../shared/platform'

@Controller('api/crm')
export class CrmController {
  @Post('convert/:id')
  async convert(@Req() req:Request,@Param('id') id:string){
    const m=await user(req),workspaceId=m.workspaceId
    if(!['owner','sales','finance'].includes(m.role))throw new ForbiddenException()
    return transaction(async ()=>{
      const source=await db.entry.findOne({_id:id,workspaceId,kind:{$in:['lead','estimate']}})
      if(!source)throw new NotFoundException()
      const lead=source.kind==='lead'
      if(m.role===(lead?'finance':'sales'))throw new ForbiddenException()
      if(source.status!==(lead?'Won':'Accepted'))throw new ConflictException('Win the lead or accept the estimate first')
      const result=await db.entry.updateOne({_id:id,workspaceId,revision:source.revision,convertedId:null},{$inc:{revision:1},status:'Converted'})
      if(!result.matchedCount)throw new ConflictException('Source already converted or updated')
      const row=await db.entry.create({
        ...await documentFields(workspaceId,lead?'client':'invoice',source.parentId),workspaceId,authorId:m.id,title:source.title,details:source.details,
        kind:lead?'client':'invoice',status:lead?'Active':'Draft',parentId:lead?null:source.parentId,
        lines:Array.isArray(source.lines)?source.lines:[],amount:source.amount,attributes:lead?Object.fromEntries(Object.entries(source.attributes as Record<string,string>).filter(([key])=>['email','phone','company'].includes(key))):{}
      })
      await db.entry.updateOne({_id:id},{convertedId:row.id})
      await db.event.create({workspaceId,actor:m.id,entry:id,action:'Converted to '+row.kind+' '+row.id})
      return row
    })
  }
}
