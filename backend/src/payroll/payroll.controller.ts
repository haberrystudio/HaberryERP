import { Controller, Get, Post, Patch, Param, Req } from '@nestjs/common'
import { Request } from 'express'
import { user } from '../shared/platform'
import { PayrollService } from './payroll.service'

@Controller('api/payroll')
export class PayrollController {
  constructor(private readonly service:PayrollService){}
  @Get() async list(@Req() req:Request){return this.service.list(await user(req))}
  @Post() async draft(@Req() req:Request){return this.service.prepare(await user(req),req.body)}
  @Patch(':id') async update(@Req() req:Request,@Param('id') id:string){return this.service.advance(await user(req),id,req.body)}
}
