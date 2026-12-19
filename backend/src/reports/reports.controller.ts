import {transaction} from '../shared/database'
import { Controller, Get, Req } from '@nestjs/common'
import { Request } from 'express'
import { db, user, owner } from '../shared/platform'
import { scope } from '../records/access'

@Controller('api')
export class ReportsController {
  @Get('activity')
  async activity(@Req() req:Request){
    const m=await user(req); owner(m);
    return db.event.find({workspaceId:m.workspaceId}).sort({created:-1}).limit(100);
  }

  @Get('reports')
  async reports(@Req() req:Request){
    const m=await user(req); owner(m)
    return db.entry.aggregate([
      {$match:{workspaceId:m.workspaceId,kind:{$ne:'time'}}},
      {$group:{_id:{kind:'$kind',status:'$status'},count:{$sum:1},paise:{$sum:'$amount'},received:{$sum:'$received'}}},
      {$project:{_id:0,kind:'$_id.kind',status:'$_id.status',count:1,paise:1,received:1}}
    ])
  }

  @Get('overview')
  async overview(@Req() req:Request){
    const m=await user(req)
    const kinds=m.role!=='owner'?['project','task','goal','leave']:['project','task','client','invoice']
    const [counts,items]=await transaction(async ()=>[
      await db.entry.aggregate<{_id:string,total:number}>([{$match:{$or:kinds.map(k=>scope(m,k))}},{$group:{_id:'$kind',total:{$sum:1}}}]),
      await db.entry.find(scope(m,'task')).sort({created:-1}).limit(5)
    ] as const)
    return kinds.map(kind=>({kind,total:counts.find(c=>c._id===kind)?.total??0,items:kind==='task'?items:[]}))
  }
}
