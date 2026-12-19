import 'reflect-metadata';
import { BadRequestException, ConflictException, ForbiddenException, UnauthorizedException } from '@nestjs/common';

import {db,Member} from './database'
export {db}
import { createHash, randomBytes, scrypt } from 'node:crypto';
import { promisify } from 'node:util';
import { Request } from 'express';
import { z } from 'zod';


export const derive = promisify(scrypt);
export const random = () => randomBytes(32).toString('hex');
export const hash = (value:string) => createHash('sha256').update(value).digest('hex');
export const token = (req:Request) => req.headers.cookie?.match(/(?:^|; *)erp=([a-f0-9]{64})(?:;|$)/)?.[1] ?? '';
export const title = z.string().trim().min(1).max(160);
export const credentials = z.object({
  email:z.string().trim().email().max(254).toLowerCase(),
  password:z.string().min(12).max(128)
});
export function parse<T extends z.ZodTypeAny>(schema:T, value:unknown):z.output<T> {
  const result = schema.safeParse(value);
  if (!result.success) throw new BadRequestException(result.error.issues.map(i=>i.path.join('.')+' '+i.message));
  return result.data;
}
export async function password(value:string, salt=random()) {
  const key = await derive(value,salt,64) as Buffer;
  return salt+'.'+key.toString('hex');
}
const authenticated=new WeakMap<Request,Member>()
export async function user(req:Request) {
  const cached=authenticated.get(req)
  if(cached)return cached
  const session = await db.session.findById(hash(token(req)))
  if(!session || session.expires<=new Date())throw new UnauthorizedException()
  const member=await db.member.findOne({_id:session.memberId,enabled:true})
  if(!member)throw new UnauthorizedException()
  authenticated.set(req,member)
  return member;
}
export function owner(m:Member) {
  if(m.role!=='owner') throw new ForbiddenException();
}
export async function unique<T>(query:Promise<T>) {
  try { return await query; }
  catch(e:any) {
    if(e.code===112) throw new ConflictException('Concurrent change. Refresh and retry.');
    if(e.code===11000) throw new ConflictException('Duplicate record or reference');
    throw e;
  }
}

