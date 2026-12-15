import {CanActivate,ExecutionContext,HttpException,Injectable} from '@nestjs/common'
import {Request} from 'express'
import {user,hash} from '../shared/platform'

@Injectable()
export class AccessGuard implements CanActivate {
  private attempts=new Map<string,{until:number,count:number}>()
  async canActivate(context:ExecutionContext){
    const req=context.switchToHttp().getRequest<Request>()
    if(req.method==='GET'&&req.path==='/api/health')return true
    const auth=req.method==='POST'&&req.path.startsWith('/api/auth/')
    if((auth&&req.params.action!=='logout')||req.path==='/api/security/password'){
      const now=Date.now()
      if(this.attempts.size>=1000)for(const [key,v] of this.attempts)if(v.until<=now)this.attempts.delete(key)
      const key=hash([req.path,req.ip,String(req.body?.email||'').toLowerCase().trim()].join('|'))
      const old=this.attempts.get(key)
      const item=old&&old.until>now?old:{until:now+60000,count:0}
      if(++item.count>10||(!old&&this.attempts.size>=10000))throw new HttpException('Retry after one minute',429)
      this.attempts.set(key,item)
    }
    if(!auth)await user(req)
    return true
  }
}
