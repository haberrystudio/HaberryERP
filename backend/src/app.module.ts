import {InventoryModule} from './inventory/inventory.module'
import {APP_GUARD} from '@nestjs/core'
import {AccessGuard} from './identity/access.guard'
import { Module } from '@nestjs/common'
import { IdentityModule } from './identity/identity.module'
import { RecordsModule } from './records/records.module'
import { ReportsModule } from './reports/reports.module'

import { PayrollModule } from './payroll/payroll.module'
import { FinanceModule } from './finance/finance.module'
import { CrmModule } from './crm/crm.module'
import { CompanyModule } from './company/company.module'
import { HrModule } from './hr/hr.module'
@Module({providers:[{provide:APP_GUARD,useClass:AccessGuard}],imports:[InventoryModule,HrModule, CompanyModule, PayrollModule, FinanceModule, CrmModule, IdentityModule, RecordsModule, ReportsModule]})
export class AppModule {}
