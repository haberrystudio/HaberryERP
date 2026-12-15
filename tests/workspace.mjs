import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { setTimeout as wait } from 'node:timers/promises'
import { randomUUID } from 'node:crypto'

test('workspace contract', async t=>{
  const api=spawn(process.execPath,['dist/main.js'],{stdio:'inherit'})
  t.after(()=>api.kill())
  const base='http://127.0.0.1:4000/api/'
  for(let i=0;i<80;i++){
    if(await fetch(base+'health').then(r=>r.ok).catch(()=>false)) break
    await wait(250)
  }
  function browser(){
    let cookie=''
    return async(path,body,expected=body?201:200,method=body?'POST':'GET')=>{
      const res=await fetch(base+path,{method,headers:{cookie,'Content-Type':'application/json'},body:JSON.stringify(body)})
      const data=await res.json()
      assert.equal(res.status,expected,path+' '+JSON.stringify(data))
      cookie=res.headers.get('set-cookie')?.split(';')[0]??cookie
      return data
    }
  }
  const a=browser(), b=browser(), staff=browser()
  const credentials=()=>({email:randomUUID()+'@example.org',password:randomUUID()})
  await a('me',undefined,401)
  for(const client of [a,b]) await client('auth/register',{workspace:'Studio',...credentials()})
  const person=credentials()
  await a('members',person)
  await staff('auth/login',person)
  await staff('members',undefined,403)
  await staff('entries/invoice',undefined,403)
  const client=await a('entries/client',{title:'Cedar'})
  assert.equal((await b('entries/client')).total,0)
  await b('entries/project',{title:'Launch',parentId:client.id},400)
  await b('entries/client/'+client.id,{status:'Archived'},404,'PATCH')
  const invoice=await a('entries/invoice',{title:'February',amount:250000,parentId:client.id})
  const url='entries/invoice/'+invoice.id
  await a(url,{status:'Paid'},400,'PATCH')
  await a(url,{status:'Sent'},200,'PATCH')
  await a('finance/invoices/'+invoice.id+'/receipts',{amount:250000,reference:randomUUID()})
  await staff('entries/time',undefined,404)
  const task=await staff('entries/task',{title:'Design'})
  await staff('entries/task/'+task.id,{status:'Done'},200,'PATCH')
  assert.equal((await a('activity')).length,6)
  await staff('auth/logout',{})
  await staff('me',undefined,401)
})
