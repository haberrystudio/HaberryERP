import { access } from '../shared/permissions'
import { Controller, ForbiddenException, Get, NotFoundException, Param, Post, Req, Res, UnauthorizedException } from '@nestjs/common'
import { Member } from '@prisma/client'
import { Request, Response } from 'express'
import { timingSafeEqual } from 'node:crypto'
import { z } from 'zod'
import { db, user, owner, parse, unique, title, credentials, token, hash, random, password } from '../shared/platform'
import { flows, parents, required, moneyKinds, fields, choices, nextStates } from '../catalog'

@Controller('api')
export class IdentityController {
  @Get('health')
  async health(){ await db.$queryRawUnsafe('SELECT 1'); return {ok:true}; }

  @Post('auth/:action')
  async auth(@Param('action') action:string,@Req() req:Request,@Res({passthrough:true}) res:Response){
    const options={httpOnly:true,secure:process.env.NODE_ENV==='production' && process.env.LOCAL_HTTP!=='1',sameSite:'strict' as const,path:'/'};
    if(action==='logout'){
      await db.session.deleteMany({where:{digest:hash(token(req))}});
      res.clearCookie('erp',options);
      return {ok:true};
    }
    let member:Member;
    if(action==='register'){
      const input=parse(credentials.extend({workspace:title}).strict(),req.body);
      member=await unique(db.member.create({data:{
        email:input.email,password:await password(input.password),role:'owner',
        workspace:{create:{name:input.workspace}}
      }}));
    } else if(action==='login'){
      const input=parse(credentials.strict(),req.body);
      const found=await db.member.findUnique({where:{email:input.email}});
      const check=await password(input.password,found?.password.split('.')[0]);
      if(!found?.enabled||!timingSafeEqual(Buffer.from(check),Buffer.from(found.password))) throw new UnauthorizedException();
      member=found;
    } else throw new NotFoundException();
    const raw=random(), maxAge=8*3600000;
    await db.$transaction(async tx=>{
      await tx.$queryRaw`SELECT id FROM "Member" WHERE id=${member.id} FOR UPDATE`
      const current=await tx.member.findUnique({where:{id:member.id}})
      if(!current?.enabled||current.password!==member.password)throw new UnauthorizedException()
      await tx.session.deleteMany({where:{memberId:member.id,expires:{lte:new Date()}}})
      await tx.session.create({data:{memberId:member.id,digest:hash(raw),expires:new Date(Date.now()+maxAge)}})
      await tx.loginRecord.create({data:{memberId:member.id}})
    })
    res.cookie('erp',raw,{...options,maxAge});
    return {ok:true};
  }

  @Get('me')
  async me(@Req() req:Request){
    const {id,email,role,workspaceId}=await user(req);
    const workspace=await db.workspace.findUniqueOrThrow({where:{id:workspaceId}});
    return {id,email,role,workspace,flows,parents,fields,choices,...access(role),required,moneyKinds,transitions:Object.fromEntries(Object.entries(flows).map(([k,list])=>[k,Object.fromEntries(list.map(s=>[s,nextStates(k,s)]))]))};
  }

  @Get('directory')
  async directory(@Req() req:Request){
    const m=await user(req)
    if(!['owner','hr','finance'].includes(m.role)) throw new ForbiddenException()
    return db.member.findMany({where:{workspaceId:m.workspaceId},select:{id:true,email:true,role:true,enabled:true}})
  }

  @Get('members')
  async members(@Req() req:Request){
    const m=await user(req); owner(m);
    return db.member.findMany({where:{workspaceId:m.workspaceId},select:{id:true,email:true,role:true,enabled:true}});
  }

  @Post('members')
  async add(@Req() req:Request){
    const m=await user(req); owner(m);
    const input=parse(credentials.extend({role:z.enum(['hr','finance','sales','staff']).default('staff')}).strict(),req.body);
    return unique(db.member.create({data:{workspaceId:m.workspaceId,role:input.role,email:input.email,
      password:await password(input.password)},select:{id:true,email:true,role:true,enabled:true}}));
  }


}
