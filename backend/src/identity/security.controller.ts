import {Controller,Get,Post,Req,NotFoundException,ForbiddenException,ConflictException} from '@nestjs/common'
import {timingSafeEqual} from 'node:crypto'
import {Request} from 'express'
import {z} from 'zod'
import {db,user,hash,password,token,parse,credentials} from '../shared/platform'

@Controller('api/security')
export class SecurityController {
  @Get()
  async list(@Req() req:Request){
    const memberId=(await user(req)).id
    const [sessions,history]=await db.$transaction([
      db.session.findMany({where:{memberId,expires:{gt:new Date()}},orderBy:{created:'desc'}}),
      db.loginRecord.findMany({where:{memberId},take:30,orderBy:{created:'desc'},select:{created:true}})
    ])
    return {history,sessions:sessions.map(({id,digest,created,expires})=>({id,created,expires,current:digest===hash(token(req))}))}
  }

  @Post('revoke')
  async revoke(@Req() req:Request){
    const memberId=(await user(req)).id
    const {id}=parse(z.object({id:z.string().uuid()}).strict(),req.body)
    const deleted=await db.session.deleteMany({where:{id,memberId,digest:{not:hash(token(req))}}})
    if(!deleted.count)throw new NotFoundException()
    return {ok:true}
  }

  @Post('password')
  async change(@Req() req:Request){
    const m=await user(req)
    const field=credentials.shape.password
    const data=parse(z.object({current:field,replacement:field}).strict().refine(v=>v.current!==v.replacement,'Choose a different password'),req.body)
    const check=await password(data.current,m.password.split('.')[0])
    if(!timingSafeEqual(Buffer.from(check),Buffer.from(m.password)))throw new ForbiddenException()
    const next=await password(data.replacement)
    await db.$transaction(async tx=>{
      const result=await tx.member.updateMany({where:{id:m.id,password:m.password},data:{password:next}})
      if(!result.count)throw new ConflictException()
      await tx.session.deleteMany({where:{memberId:m.id}})
    })
    return {ok:true}
  }
}
