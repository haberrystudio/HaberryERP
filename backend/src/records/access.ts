import {manages} from '../shared/permissions'
import { BadRequestException, ConflictException, Controller, ForbiddenException, Get, Module, NotFoundException, Param, Patch, Post, Req, Res, UnauthorizedException } from '@nestjs/common'
import { Member } from '@prisma/client'
import { Request, Response } from 'express'
import { timingSafeEqual } from 'node:crypto'
import { z } from 'zod'
import { db, user, owner, parse, unique, title, credentials, token, hash, random, password } from '../shared/platform'
import {flows,parents,required,moneyKinds,read,write,personal,fields,choices,validate,nextStates} from '../catalog'
export function scope(m:Member,kind:string) {
  if(!Object.hasOwn(flows,kind)) throw new NotFoundException();
  if(!read.includes(kind)&&!manages(m.role,kind)) throw new ForbiddenException();
  return {workspaceId:m.workspaceId,kind,...(!manages(m.role,kind) && personal.includes(kind)?{authorId:m.id}:{})};
}

