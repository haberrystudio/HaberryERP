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
    return db.$transaction(async tx=>{
      const source=await tx.entry.findFirst({where:{id,workspaceId,kind:{in:['lead','estimate']}}})
      if(!source)throw new NotFoundException()
      const lead=source.kind==='lead'
      if(m.role===(lead?'finance':'sales'))throw new ForbiddenException()
      if(source.status!==(lead?'Won':'Accepted'))throw new ConflictException('Win the lead or accept the estimate first')
      const result=await tx.entry.updateMany({where:{id,workspaceId,revision:source.revision,OR:[{convertedId:null},{convertedId:{isSet:false}}]},data:{revision:{increment:1},status:'Converted'}})
      if(!result.count)throw new ConflictException('Source already converted or updated')
      const row=await tx.entry.create({data:{
        ...await documentFields(tx,workspaceId,lead?'client':'invoice',source.parentId),workspaceId,authorId:m.id,title:source.title,details:source.details,
        kind:lead?'client':'invoice',status:lead?'Active':'Draft',parentId:lead?null:source.parentId,
        lines:Array.isArray(source.lines)?source.lines:[],amount:source.amount,attributes:lead?Object.fromEntries(Object.entries(source.attributes as Record<string,string>).filter(([key])=>['email','phone','company'].includes(key))):{}
      }})
      await tx.entry.update({where:{id},data:{convertedId:row.id}})
      await tx.event.create({data:{workspaceId,actor:m.id,entry:id,action:'Converted to '+row.kind+' '+row.id}})
      return row
    })
  }
}
