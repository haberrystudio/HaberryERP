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
import {flows,parents,required,moneyKinds,read,write,personal,fields,choices,validate,nextStates} from './catalog'
const attributes=z.record(z.string().trim().max(500)).default({})
async function checkFields(workspaceId:string,kind:string,values:Record<string,string>){
  validate(kind,values)
  for(const key of ['assignee','custodian']){
    if(values[key]&&!await db.member.findFirst({where:{workspaceId,id:values[key]}}))throw new BadRequestException('Invalid member')
  }
}
const entry = z.object({
  attributes, title, details:z.string().trim().max(2000).default(''),
  amount:z.number().int().min(0).max(2147483647).default(0),
  parentId:z.string().uuid().optional()
}).strict();
function scope(m:Member,kind:string) {
  if(!Object.hasOwn(flows,kind)) throw new NotFoundException();
  if(!read.includes(kind)) owner(m);
  return {workspaceId:m.workspaceId,kind,...(m.role==='staff' && personal.includes(kind)?{authorId:m.id}:{})};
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
    return {id,email,role,workspace,flows,parents,fields,choices,read,write,required,moneyKinds,transitions:Object.fromEntries(Object.entries(flows).map(([k,list])=>[k,Object.fromEntries(list.map(s=>[s,nextStates(k,s)]))]))};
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
    const m=await user(req)
    const {q,status,parentId}=parse(z.object({q:z.string().trim().max(120).optional(),status:title.optional(),parentId:z.string().uuid().optional()}),req.query)
    const where={...scope(m,kind),status,parentId,...(q?{title:{contains:q,mode:'insensitive' as const}}:{})}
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
    if(m.role==='staff'&&!write.includes(kind)) throw new ForbiddenException();
    const input=parse(entry,req.body);
    if(moneyKinds.includes(kind)!==(input.amount>0)) throw new BadRequestException('Only financial entries require positive paise');
    await checkFields(workspaceId,kind,input.attributes)
    if(required.includes(kind)&&!input.parentId) throw new BadRequestException('Select a parent record');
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
    return unique(db.$transaction(async tx=>{
      const row=await tx.entry.findFirst({where:{...where,id}});
      if(!row) throw new NotFoundException();
      if(kind==='time'&&row.authorId!==m.id) throw new ForbiddenException();
      if(!nextStates(kind,row.status).includes(status)) throw new BadRequestException('Invalid transition');
      const updated=new Date()
      const elapsed=kind==='time'&&row.status==='Running'?Math.max(0,Math.floor((+updated- +row.updated)/1000)):0
      const result=await tx.entry.updateMany({where:{id,...where,revision:row.revision},data:{status,updated,revision:{increment:1},seconds:{increment:elapsed}}});
      if(!result.count) throw new ConflictException('Refresh and retry');
      await tx.event.create({data:{workspaceId:m.workspaceId,actor:m.id,entry:id,action:kind+' '+row.status+' → '+status}});
      return tx.entry.findUniqueOrThrow({where:{id}});
    }));
  }

  @Patch('entries/:kind/:id/content')
  async edit(@Req() req:Request,@Param('kind') kind:string,@Param('id') id:string){
    const m=await user(req),where=scope(m,kind)
    if(m.role!=='owner'&&kind!=='task')throw new ForbiddenException()
    if(['time','timesheet','leave','income','expense','comment'].includes(kind))throw new ForbiddenException()
    const input=parse(z.object({revision:z.number().int().nonnegative(),title,details:z.string().max(2000),attributes}),req.body)
    await checkFields(m.workspaceId,kind,input.attributes)
    return db.$transaction(async tx=>{
      const row=await tx.entry.findFirst({where:{...where,id}})
      if(!row)throw new NotFoundException()
      if(moneyKinds.includes(kind)&&row.status!=='Draft')throw new ForbiddenException()
      const {revision,...values}=input
      const result=await tx.entry.updateMany({where:{...where,id,revision},data:{...values,revision:{increment:1}}})
      if(!result.count)throw new ConflictException('Refresh before editing')
      await tx.event.create({data:{workspaceId:m.workspaceId,actor:m.id,entry:id,action:kind+' edited'}})
      return tx.entry.findUniqueOrThrow({where:{id}})
    })
  }

  @Get('reports')
  async reports(@Req() req:Request){
    const m=await user(req); owner(m)
    const groups=await db.entry.groupBy({by:['kind','status'],where:{workspaceId:m.workspaceId},_count:true,_sum:{amount:true,seconds:true}})
    return groups.map(g=>({kind:g.kind,status:g.status,count:g._count,paise:g._sum.amount??0,seconds:g._sum.seconds??0}))
  }

  @Get('overview')
  async overview(@Req() req:Request){
    const m=await user(req)
    const kinds=m.role==='staff'?['project','task','time','leave']:['project','task','client','invoice']
    const [counts,items]=await db.$transaction([
      db.entry.groupBy({by:['kind'],where:{OR:kinds.map(k=>scope(m,k))},_count:true}),
      db.entry.findMany({where:scope(m,'task'),orderBy:{created:'desc'},take:5})
    ])
    return kinds.map(kind=>({kind,total:counts.find(c=>c.kind===kind)?._count??0,items:kind==='task'?items:[]}))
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
