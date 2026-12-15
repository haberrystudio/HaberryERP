import { Module, Controller, Patch, Param, Req, NotFoundException } from '@nestjs/common'
import {Request} from 'express'
import {z} from 'zod'
import {db,user,owner,parse,title} from '../shared/platform'

@Controller('api/company')
class CompanyController {
  @Patch()
  async update(@Req() req:Request){
    const m=await user(req);owner(m)
    const {name,...profile}=parse(z.object({
      name:title, address:z.string().max(500), registration:z.string().max(60),
      phone:z.string().max(40),email:z.union([z.literal(''),z.string().email()]),
      fiscalStart:z.string().regex(/^(0[1-9]|1[0-2])$/)
    }).strict(),req.body)
    return db.$transaction(async tx=>{
      const row=await tx.workspace.update({where:{id:m.workspaceId},data:{name,profile}})
      await tx.event.create({data:{workspaceId:m.workspaceId,entry:m.workspaceId,actor:m.id,action:'Company profile changed'}})
      return row
    })
  }

  @Patch('members/:id')
  async change(@Req() req:Request,@Param('id') id:string){
    const m=await user(req);owner(m)
    const data=parse(z.object({role:z.enum(['staff','hr','sales','finance']),enabled:z.boolean()}).strict(),req.body)
    return db.$transaction(async tx=>{
      const changed=await tx.member.updateMany({where:{workspaceId:m.workspaceId,id,role:{not:'owner'}},data})
      if(!changed.count)throw new NotFoundException()
      await tx.session.deleteMany({where:{memberId:id}})
      await tx.event.create({data:{workspaceId:m.workspaceId,entry:id,actor:m.id,action:'Access '+data.role+' '+(data.enabled?'enabled':'disabled')}})
      return {ok:true}
    })
  }
}
@Module({controllers:[CompanyController]})
export class CompanyModule {}
