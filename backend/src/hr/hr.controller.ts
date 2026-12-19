import {transaction} from '../shared/database'
import { Controller, Get, Req } from '@nestjs/common'
import { Request } from 'express'
import { db, user } from '../shared/platform'

@Controller('api/hr')
export class HrController {
  @Get('self')
  async self(@Req() req:Request) {
    const m=await user(req),workspaceId=m.workspaceId
    const [profile,tasks,leave]=await transaction(async ()=>[
      await db.entry.findOne({workspaceId,kind:'employee',accountId:m.id},'title status attributes'),
      await db.entry.find({workspaceId,kind:'task',assignedTo:m.id,status:{$ne:'Done'}}).sort({updated:-1}),
      await db.entry.find({workspaceId,kind:'leave',authorId:m.id}).sort({created:-1})
    ] as const)
    const shifts=profile?await db.entry.find({workspaceId,kind:'shift',parentId:profile.id},'title status attributes -_id').sort({created:-1}):[]
    return {profile,tasks,leave,shifts}
  }
}
