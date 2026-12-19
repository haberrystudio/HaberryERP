import { Controller, Get, Req } from '@nestjs/common'
import { Request } from 'express'
import { db, user, owner } from '../shared/platform'
import { scope } from '../records/access'

@Controller('api')
export class ReportsController {
  @Get('activity')
  async activity(@Req() req:Request){
    const m=await user(req); owner(m);
    return db.event.findMany({where:{workspaceId:m.workspaceId},orderBy:{created:'desc'},take:100});
  }

  @Get('reports')
  async reports(@Req() req:Request){
    const m=await user(req); owner(m)
    const groups=await db.entry.groupBy({by:['kind','status'],where:{workspaceId:m.workspaceId,kind:{not:'time'}},_count:true,_sum:{amount:true,received:true}})
    return groups.map(g=>({kind:g.kind,status:g.status,count:g._count,paise:g._sum.amount??0,received:g._sum.received??0}))
  }

  @Get('overview')
  async overview(@Req() req:Request){
    const m=await user(req)
    const kinds=m.role!=='owner'?['project','task','goal','leave']:['project','task','client','invoice']
    const [counts,items]=await db.$transaction([
      db.entry.groupBy({by:['kind'],orderBy:{kind:'asc'},where:{OR:kinds.map(k=>scope(m,k))},_count:true}),
      db.entry.findMany({where:scope(m,'task'),orderBy:{created:'desc'},take:5})
    ])
    return kinds.map(kind=>({kind,total:counts.find(c=>c.kind===kind)?._count??0,items:kind==='task'?items:[]}))
  }
}
