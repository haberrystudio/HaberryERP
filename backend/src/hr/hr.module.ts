import {Controller, Get, Module, Req} from '@nestjs/common'
import {Request} from 'express'
import {db,user} from '../shared/platform'

@Controller('api/hr')
class HrController {
  @Get('self')
  async self(@Req() req:Request) {
    const m=await user(req),workspaceId=m.workspaceId
    const [profile,tasks,leave]=await db.$transaction([
      db.entry.findFirst({where:{workspaceId,kind:'employee',attributes:{path:['account'],equals:m.id}},
        select:{id:true,title:true,status:true,attributes:true}}),
      db.entry.findMany({where:{workspaceId,kind:'task',attributes:{path:['assignee'],equals:m.id},status:{not:'Done'}},orderBy:{updated:'desc'}}),
      db.entry.findMany({where:{workspaceId,kind:'leave',authorId:m.id},orderBy:{created:'desc'}})
    ])
    const shifts=profile?await db.entry.findMany({where:{workspaceId,kind:'shift',parentId:profile.id},
      select:{title:true,status:true,attributes:true},orderBy:{created:'desc'}}):[]
    return {profile,tasks,leave,shifts}
  }
}
@Module({controllers:[HrController]})
export class HrModule {}
