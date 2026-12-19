import {transaction} from '../shared/database'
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
    const [sessions,history]=await transaction(async ()=>[
      await db.session.find({memberId,expires:{$gt:new Date()}}).sort({created:-1}),
      await db.loginRecord.find({memberId},'created -_id').limit(30).sort({created:-1})
    ] as const)
    return {history,sessions:sessions.map(({id,_id,created,expires})=>({id,created,expires,current:_id===hash(token(req))}))}
  }

  @Post('revoke')
  async revoke(@Req() req:Request){
    const memberId=(await user(req)).id
    const {id}=parse(z.object({id:z.string().uuid()}).strict(),req.body)
    const deleted=await db.session.deleteMany({id,memberId,_id:{$ne:hash(token(req))}})
    if(!deleted.deletedCount)throw new NotFoundException()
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
    await transaction(async ()=>{
      const result=await db.member.updateOne({_id:m.id,password:m.password},{password:next})
      if(!result.matchedCount)throw new ConflictException()
      await db.session.deleteMany({memberId:m.id})
    })
    return {ok:true}
  }
}
