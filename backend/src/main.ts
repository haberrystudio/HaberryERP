import 'reflect-metadata'
import { Module } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { Request, Response } from 'express'
import { IdentityModule } from './identity/identity.module'
import { RecordsModule } from './records/records.module'
import { ReportsModule } from './reports/reports.module'

@Module({imports:[IdentityModule, RecordsModule, ReportsModule]})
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
