import {SecurityController} from './security.controller'
import { Module } from '@nestjs/common'
import { IdentityController } from './identity.controller'

@Module({controllers:[IdentityController,SecurityController]})
export class IdentityModule {}
