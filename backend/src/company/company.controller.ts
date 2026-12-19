import {transaction} from '../shared/database'
import { Controller, Patch, Param, Req, NotFoundException } from '@nestjs/common'
import { Request } from 'express'
import { z } from 'zod'
import { db, user, owner, parse, title } from '../shared/platform'

@Controller('api/company')
export class CompanyController {
  @Patch()
  async update(@Req() req:Request){
    const m=await user(req);owner(m)
    const {name,...profile}=parse(z.object({
      name:title, address:z.string().max(500), registration:z.string().max(60),
      phone:z.string().max(40),email:z.union([z.literal(''),z.string().email()]),
      fiscalStart:z.string().regex(/^(0[1-9]|1[0-2])$/)
    }).strict(),req.body)
    return transaction(async ()=>{
      const row=await db.workspace.findByIdAndUpdate(m.workspaceId,{name,profile},{new:true}).orFail()
      await db.event.create({workspaceId:m.workspaceId,entry:m.workspaceId,actor:m.id,action:'Company profile changed'})
      return row
    })
  }

  @Patch('members/:id')
  async change(@Req() req:Request,@Param('id') id:string){
    const m=await user(req);owner(m)
    const data=parse(z.object({role:z.enum(['staff','hr','sales','finance']),enabled:z.boolean()}).strict(),req.body)
    return transaction(async ()=>{
      const changed=await db.member.updateOne({workspaceId:m.workspaceId,_id:id,role:{$ne:'owner'}},data)
      if(!changed.matchedCount)throw new NotFoundException()
      await db.session.deleteMany({memberId:id})
      await db.event.create({workspaceId:m.workspaceId,entry:id,actor:m.id,action:'Access '+data.role+' '+(data.enabled?'enabled':'disabled')})
      return {ok:true}
    })
  }
}
