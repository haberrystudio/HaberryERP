import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { setTimeout as wait } from 'node:timers/promises'

const origin='http://127.0.0.1:3000'
for(let n=0;n<60;n++){
  if(await fetch(origin+'/api/health').then(r=>r.ok).catch(()=>false))break
  await wait(2000)
}
assert.deepEqual(await (await fetch(origin+'/api/health')).json(),{ok:true})
const html=await (await fetch(origin)).text()
assert.match(html,/Haberry ERP/)
const asset=html.match(/src="(\/_next\/static\/[^"]+\.js[^"]*)"/)?.[1]
assert.ok(asset)
assert.equal((await fetch(origin+asset)).status,200)
const res=await fetch(origin+'/api/auth/register',{
  method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({email:randomUUID()+'@example.org',password:randomUUID(),workspace:'Docker test'})
})
assert.equal(res.status,201)
const cookie=res.headers.get('set-cookie')
assert.match(cookie,/HttpOnly/i)
const me=await fetch(origin+'/api/me',{headers:{cookie:cookie.split(';')[0]}})
assert.equal((await me.json()).workspace.name,'Docker test')
console.log('Verified frontend assets, proxy, migrations and authenticated session')
