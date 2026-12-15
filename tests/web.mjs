import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { setTimeout as wait } from 'node:timers/promises'

test('Next.js forwards requests and cookies to Nest', {timeout:60000}, async t=>{
  const api=spawn(process.execPath,['backend/dist/main.js'],{stdio:'inherit'})
  t.after(()=>api.kill())
  for(let i=0;i<100;i++){
    if(await fetch('http://127.0.0.1:4000/api/health').then(r=>r.ok).catch(()=>false)) break
    await wait(250)
  }
  const web=spawn(process.execPath,['frontend/node_modules/next/dist/bin/next','start','frontend','-p','3100'],{stdio:'inherit'})
  t.after(()=>web.kill())
  const base='http://127.0.0.1:3100'
  for(let i=0;i<100;i++){
    if(await fetch(base+'/api/health').then(r=>r.ok).catch(()=>false)) break
    await wait(250)
  }
  const html=await (await fetch(base)).text()
  assert.match(html,/Haberry ERP/)
  const res=await fetch(base+'/api/auth/register',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({email:crypto.randomUUID()+'@example.org',password:crypto.randomUUID(),workspace:'Web smoke'})
  })
  assert.equal(res.status,201)
  const cookie=res.headers.get('set-cookie')
  assert.match(cookie,/HttpOnly/i)
  const me=await fetch(base+'/api/me',{headers:{cookie:cookie.split(';')[0]}})
  assert.equal((await me.json()).workspace.name,'Web smoke')
})
