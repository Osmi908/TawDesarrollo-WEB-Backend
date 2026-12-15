import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { DbService } from './db.service'
import { AdminGuard, ApiController, JwtGuard } from './api.controller'

@Module({ imports:[ConfigModule.forRoot({isGlobal:true})], controllers: [ApiController], providers: [DbService, JwtGuard, AdminGuard] })
export class AppModule {}
