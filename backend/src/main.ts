import 'dotenv/config'
import 'reflect-metadata'
import {startupMessage} from './shared/startup'
import { AppModule } from './app.module'
import { NestFactory } from '@nestjs/core'
import { Request, Response } from 'express'
import {connectDatabase} from './shared/database'
async function main(){
  await connectDatabase()
  const app=await NestFactory.create(AppModule);
  app.use((req:Request,res:Response,next:()=>void)=>{
    res.setHeader('Cache-Control','no-store');
    if(req.method!=='GET'&&!req.is('application/json')) return res.sendStatus(415);
    next();
  });
  await app.listen(Number(process.env.PORT || 4000),process.env.API_BIND || '127.0.0.1');
}
main().catch(error=>{
  console.error('Startup failed.', startupMessage(error, 'API startup'))
  process.exit(1)
})
