import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { setTimeout as wait } from 'node:timers/promises'
import { randomUUID } from 'node:crypto'

test('workspace contract', async t=>{
  const api=spawn(process.execPath,['backend/dist/main.js'],{stdio:'inherit'})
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
  const employee=await a('members',person)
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
  const draft={title:'Design',parentId:client.id,lines:[{description:'Page',unit:10000,quantity:2,discount:1000,taxBps:1800}]}
  await a('entries/estimate',{...draft,amount:1000},400)
  const quote=await a('entries/estimate',draft)
  assert.equal(quote.amount,22420)
  assert.match(quote.documentNumber,/^EST-/)
  assert.equal(quote.customer.name,'Cedar')
  await a('entries/estimate/'+quote.id,{status:'Accepted'},200,'PATCH')
  const converted=await a('crm/convert/'+quote.id,{})
  assert.deepEqual(converted.lines,quote.lines)
  assert.match(converted.documentNumber,/^INV-/)
  const product=await a('entries/product',{title:'Adapter',attributes:{quantity:'8'}})
  const movements='inventory/'+product.id+'/movements'
  const issue={delta:-5,reference:randomUUID(),reason:'Sale'}
  await staff(movements,issue,403)
  assert.equal((await a(movements,issue)).balance,3)
  await a(movements,{...issue,delta:1},409)
  await a(movements,{...issue,reference:randomUUID()},400)
  assert.equal((await a(movements)).length,2)
  assert.equal((await b(movements)).length,0)
  await a('entries/product/'+product.id+'/content',{title:'Changed',revision:1,details:'',attributes:{quantity:'5'}},400,'PATCH')
  const hr=browser(),finance=browser(),sales=browser()
  for(const [role,actor] of [['hr',hr],['finance',finance],['sales',sales]]){
    const details=credentials()
    await a('members',{...details,role})
    await actor('auth/login',details)
  }
  await hr('entries/invoice',undefined,403)
  await finance('entries/candidate',undefined,403)
  await sales('finance/trial-balance',undefined,403)
  const pay={memberId:employee.id,month:'2026-12',base:2000000,allowances:100000,bonus:50000,deductions:80000}
  await b('payroll',pay,404)
  const slip=await hr('payroll',pay)
  assert.equal(slip.net,2070000)
  await hr('payroll',pay,409)
  assert.equal((await staff('payroll')).length,0)
  const payUrl='payroll/'+slip.id
  await finance(payUrl,{status:'Approved'},403,'PATCH')
  await a(payUrl,{status:'Approved'},200,'PATCH')
  assert.equal((await staff('payroll'))[0].net,2070000)
  assert.equal((await sales('payroll')).length,0)
  const settlement={status:'Paid',reference:randomUUID()}
  await finance(payUrl,settlement,200,'PATCH')
  await finance(payUrl,settlement,409,'PATCH')
  const lead=await sales('entries/lead',{title:'Trial'})
  await sales('entries/lead/'+lead.id,{status:'Won'},200,'PATCH')
  const customer=await sales('crm/convert/'+lead.id,{})
  await sales('crm/convert/'+lead.id,{},409)
  const estimate=await sales('entries/estimate',{title:'Launch',parentId:customer.id,amount:20000})
  await sales('entries/estimate/'+estimate.id,{status:'Accepted'},200,'PATCH')
  const bill=await finance('crm/convert/'+estimate.id,{})
  await finance('entries/invoice/'+bill.id,{status:'Sent'},200,'PATCH')
  const receive='finance/invoices/'+bill.id+'/receipts'
  const partial={reference:randomUUID(),amount:8000}
  await finance(receive,partial)
  await finance(receive,partial,409)
  await finance(receive,{reference:randomUUID(),amount:12001},400)
  const balance=await finance('finance/trial-balance')
  assert.equal(balance.find(r=>r.account==='Receivables').debit,12000)
  assert.equal(balance.reduce((v,r)=>v+r.debit-r.credit,0),0)
  const leave=await staff('entries/leave',{title:'Annual leave',attributes:{start:'2026-12-21',end:'2026-12-22'}})
  await hr('entries/leave/'+leave.id,{status:'Approved'},200,'PATCH')
  const second=await staff('entries/leave',{title:'Overlap',attributes:{start:'2026-12-22',end:'2026-12-23'}})
  await hr('entries/leave/'+second.id,{status:'Approved'},409,'PATCH')
  await hr('entries/employee',{title:'Designer',attributes:{account:employee.id}})
  assert.equal((await staff('hr/self')).profile.title,'Designer')
  assert.equal((await sales('hr/self')).profile,null)
  const rate={effective:'2027-01',base:500000,memberId:employee.id}
  await staff('payroll/rates',rate,403)
  await hr('payroll/rates',rate)
  await hr('payroll/rates',{...rate,effective:'2027-02',base:650000})
  assert.equal((await hr('payroll/generate',{month:'2027-03'})).created,1)
  assert.equal((await hr('payroll/generate',{month:'2027-03'})).created,0)
  assert.equal((await hr('payroll')).find(x=>x.month==='2027-03').net,650000)
  await a('company/members/'+employee.id,{role:'staff',enabled:false},200,'PATCH')
  await staff('me',undefined,401)
  await staff('auth/login',person,401)
  const two=browser(), details=credentials()
  await a('members',details)
  await two('auth/login',details)
  const other=browser()
  await other('auth/login',details)
  const sessions=await two('security')
  assert.equal(sessions.history.length,2)
  const id=sessions.sessions.find(s=>!s.current).id
  await b('security/revoke',{id},404)
  await two('security/revoke',{id})
  await other('me',undefined,401)
  const replacement=randomUUID()
  await two('security/password',{current:details.password,replacement})
  await two('me',undefined,401)
  await two('auth/login',details,401)
  await two('auth/login',{...details,password:replacement})
  await staff('auth/logout',{})
  await staff('me',undefined,401)
})
