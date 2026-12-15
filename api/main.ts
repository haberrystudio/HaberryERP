import 'reflect-metadata';
import { BadRequestException, ConflictException, Controller, ForbiddenException, Get, Module, NotFoundException, Param, Patch, Post, Req, Res, UnauthorizedException } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { Member, PrismaClient } from '@prisma/client';
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { Request, Response } from 'express';
import { z } from 'zod';

const db = new PrismaClient();
const derive = promisify(scrypt);
const random = () => randomBytes(32).toString('hex');
const hash = (value:string) => createHash('sha256').update(value).digest('hex');
const token = (req:Request) => req.headers.cookie?.match(/(?:^|; *)erp=([a-f0-9]{64})(?:;|$)/)?.[1] ?? '';
const title = z.string().trim().min(1).max(160);
const credentials = z.object({
  email:z.string().trim().email().max(254).toLowerCase(),
  password:z.string().min(12).max(128)
});
function parse<T extends z.ZodTypeAny>(schema:T, value:unknown):z.output<T> {
  const result = schema.safeParse(value);
  if (!result.success) throw new BadRequestException(result.error.issues.map(i=>i.path.join('.')+' '+i.message));
  return result.data;
}
async function password(value:string, salt=random()) {
  const key = await derive(value,salt,64) as Buffer;
  return salt+'.'+key.toString('hex');
}
async function user(req:Request) {
  const session = await db.session.findUnique({where:{digest:hash(token(req))},include:{member:true}});
  if (!session || session.expires <= new Date()) throw new UnauthorizedException();
  return session.member;
}
function owner(m:Member) {
  if(m.role!=='owner') throw new ForbiddenException();
}
async function unique<T>(query:Promise<T>) {
  try { return await query; }
  catch(e:any) {
    if(e.code==='P2002') throw new ConflictException('Email already registered or a timer is running');
    throw e;
  }
}
const flows:Record<string,string[]> = {
  lead:['New','Qualified','Won','Lost'], client:['Active','Archived'],
  project:['Planned','Active','Completed'], task:['To do','In progress','Done'],
  time:['Running','Stopped'], leave:['Requested','Approved','Rejected'],
  candidate:['Applied','Interview','Hired','Rejected'], invoice:['Draft','Sent','Paid'],
  expense:['Recorded'], asset:['Available','Assigned'], goal:['Open','Achieved']
};
const parents:Record<string,string> = {project:'client',task:'project',time:'task',invoice:'client',expense:'project'};
const entry = z.object({
  title, details:z.string().trim().max(2000).default(''),
  amount:z.number().int().min(0).max(2147483647).default(0),
  parentId:z.string().uuid().optional()
}).strict();
function scope(m:Member,kind:string) {
  if(!Object.hasOwn(flows,kind)) throw new NotFoundException();
  if(!['project','task','time','leave','goal'].includes(kind)) owner(m);
  return {workspaceId:m.workspaceId,kind,...(m.role==='staff' && ['time','leave'].includes(kind)?{authorId:m.id}:{})};
}

@Controller('api')
class Api {
  @Get('health')
  async health(){ await db.$queryRawUnsafe('SELECT 1'); return {ok:true}; }

  @Post('auth/:action')
  async auth(@Param('action') action:string,@Req() req:Request,@Res({passthrough:true}) res:Response){
    const options={httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict' as const,path:'/'};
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
      if(!found||!timingSafeEqual(Buffer.from(check),Buffer.from(found.password))) throw new UnauthorizedException();
      member=found;
    } else throw new NotFoundException();
    const raw=random(), maxAge=8*3600000;
    await db.session.create({data:{memberId:member.id,digest:hash(raw),expires:new Date(Date.now()+maxAge)}});
    res.cookie('erp',raw,{...options,maxAge});
    return {ok:true};
  }

  @Get('me')
  async me(@Req() req:Request){
    const {id,email,role,workspaceId}=await user(req);
    const workspace=await db.workspace.findUniqueOrThrow({where:{id:workspaceId}});
    return {id,email,role,workspace,flows,parents};
  }

  @Get('members')
  async members(@Req() req:Request){
    const m=await user(req); owner(m);
    return db.member.findMany({where:{workspaceId:m.workspaceId},select:{id:true,email:true,role:true}});
  }

  @Post('members')
  async add(@Req() req:Request){
    const m=await user(req); owner(m);
    const input=parse(credentials.strict(),req.body);
    return unique(db.member.create({data:{workspaceId:m.workspaceId,role:'staff',email:input.email,
      password:await password(input.password)},select:{id:true,email:true,role:true}}));
  }

  @Get('activity')
  async activity(@Req() req:Request){
    const m=await user(req); owner(m);
    return db.event.findMany({where:{workspaceId:m.workspaceId},orderBy:{created:'desc'},take:100});
  }

  @Get('entries/:kind')
  async list(@Req() req:Request,@Param('kind') kind:string){
    const m=await user(req), where=scope(m,kind);
    const page=parse(z.coerce.number().int().min(1).max(100000),req.query.page??1);
    const [items,total]=await db.$transaction([
      db.entry.findMany({where,orderBy:[{created:'desc'},{id:'desc'}],take:50,skip:(page-1)*50}),
      db.entry.count({where})
    ]);
    return {items,total,page};
  }

  @Post('entries/:kind')
  async create(@Req() req:Request,@Param('kind') kind:string){
    const m=await user(req), {workspaceId}=scope(m,kind);
    if(m.role==='staff'&&!['task','time','leave'].includes(kind)) throw new ForbiddenException();
    const input=parse(entry,req.body);
    if(['invoice','expense'].includes(kind)!==(input.amount>0)) throw new BadRequestException('Only financial entries require positive paise');
    if(kind==='invoice'&&!input.parentId) throw new BadRequestException('Select a client');
    if(input.parentId && (!parents[kind]||!await db.entry.findFirst({where:{id:input.parentId,workspaceId,kind:parents[kind]}})))
      throw new BadRequestException('Invalid parent');
    return unique(db.$transaction(async tx=>{
      const row=await tx.entry.create({data:{...input,workspaceId,kind,authorId:m.id,status:flows[kind][0]}});
      await tx.event.create({data:{workspaceId,actor:m.id,entry:row.id,action:kind+' created'}});
      return row;
    }));
  }

  @Patch('entries/:kind/:id')
  async change(@Req() req:Request,@Param('kind') kind:string,@Param('id') id:string){
    const m=await user(req), where=scope(m,kind);
    if(m.role==='staff'&&!['task','time'].includes(kind)) throw new ForbiddenException();
    const {status}=parse(z.object({status:title}).strict(),req.body);
    return db.$transaction(async tx=>{
      const row=await tx.entry.findFirst({where:{...where,id}});
      if(!row) throw new NotFoundException();
      if(kind==='time'&&row.authorId!==m.id) throw new ForbiddenException();
      const states=flows[kind], index=states.indexOf(status);
      if(index<0||status===row.status||
        (kind==='leave'&&row.status!=='Requested')||
        (['invoice','time'].includes(kind)&&index!==states.indexOf(row.status)+1))
        throw new BadRequestException('Invalid transition');
      const result=await tx.entry.updateMany({where:{id,...where,status:row.status},data:{status}});
      if(!result.count) throw new ConflictException('Refresh and retry');
      await tx.event.create({data:{workspaceId:m.workspaceId,actor:m.id,entry:id,action:kind+' '+row.status+' → '+status}});
      return tx.entry.findUniqueOrThrow({where:{id}});
    });
  }
}
@Module({controllers:[Api]})
class AppModule {}
async function main(){
  const app=await NestFactory.create(AppModule);
  app.use((req:Request,res:Response,next:()=>void)=>{
    res.setHeader('Cache-Control','no-store');
    if(req.method!=='GET'&&!req.is('application/json')) return res.sendStatus(415);
    next();
  });
  await app.listen(4000,'127.0.0.1');
}
void main();
