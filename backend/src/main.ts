import 'reflect-metadata'
import { Module } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { Request, Response } from 'express'
import { IdentityModule } from './identity/identity.module'
import { RecordsModule } from './records/records.module'
import { ReportsModule } from './reports/reports.module'

import { PayrollModule } from './payroll/payroll.module'
import { FinanceModule } from './finance/finance.module'
import { CrmModule } from './crm/crm.module'
import { CompanyModule } from './company/company.module'
import { HrModule } from './hr/hr.module'
@Module({imports:[HrModule, CompanyModule, PayrollModule, FinanceModule, CrmModule, IdentityModule, RecordsModule, ReportsModule]})
class AppModule {}
async function main(){
  const app=await NestFactory.create(AppModule);
  app.use((req:Request,res:Response,next:()=>void)=>{
    res.setHeader('Cache-Control','no-store');
    if(req.method!=='GET'&&!req.is('application/json')) return res.sendStatus(415);
    next();
  });
  await app.listen(4000,process.env.API_BIND || '127.0.0.1');
}
void main();
