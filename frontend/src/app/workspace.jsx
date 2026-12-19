'use client'
import { useEffect, useState } from 'react'

import {MyWork,Company,Balance,Payroll,Cash,Receipts} from './business'
import {usePathname,useRouter} from 'next/navigation'
import {Board,CalendarView,TableView,exportRecords} from './views'
import {Items,PrintDocument} from './billing'
import Inventory from './inventory'
import Security from './security'
const labels={security:'Account security',self:'My work',company:'Company settings',balance:'Trial balance',home:'Overview',project:'Projects',task:'Tasks',payroll:'Payroll',receipts:'Payments',cash:'Cash flow',goal:'Goals',lead:'Leads',client:'Clients',invoice:'Invoices',expense:'Expenses',members:'User accounts',leave:'Leave requests',candidate:'Recruitment',asset:'Equipment',activity:'Audit history'}
Object.assign(labels,{department:'Departments',team:'Teams',position:'Positions',employee:'Employee profiles',holiday:'Holidays',appointment:'Appointments',interview:'Interviews',shift:'Shifts',initiative:'Initiatives',milestone:'Milestones',comment:'Task comments',vendor:'Vendors',product:'Inventory',estimate:'Estimates',proposal:'Proposals',income:'Income',document:'Documents',policy:'Policies',tag:'Tags',article:'Help articles',contract:'Contracts',expensePlan:'Recurring expenses',timesheet:'Timesheets',purchase:'Purchase orders',review:'Reviews',eventType:'Event types',employmentType:'Employment types',level:'Employee levels',reports:'Reports'})
const groups={
 Workspace:['home','self','project','task','milestone','comment','timesheet','goal','initiative','reports'],
 Sales:['lead','client','proposal','estimate','contract','appointment','eventType'],
 Accounting:['balance','cash','invoice','receipts','income','expense','expensePlan','purchase'],
 Employees:['payroll','members','employee','department','team','position','level','employmentType','candidate','interview','review','leave','shift','holiday'],
 Resources:['security','company','asset','vendor','product','document','policy','tag','article','activity']
}
const money=value=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(value/100)
async function request(path,body,method=body?'POST':'GET'){
  const res=await fetch('/api/'+path,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
  if(res.status===401&&path!=='auth/login'&&path!=='me') location.reload()
  const data=await res.json()
  if(!res.ok) throw Error(res.status===401?'Check your email and password.':String(data.message||'Request failed'))
  return data
}
function fields(e){e.preventDefault();return Object.fromEntries(new FormData(e.currentTarget))}
function Credentials(){
  return <><label>Email<input name="email" type="email" required autoComplete="username"/></label>
    <label>Password<input name="password" type="password" required minLength={12} maxLength={128} placeholder="At least 12 characters"/></label></>
}
export default function Page(){
  const router=useRouter()
  const section=usePathname().split('/')[1]||'home'
  const [me,setMe]=useState(),[register,toggle]=useState(false),[error,fail]=useState(''),[busy,lock]=useState(false)
  useEffect(()=>{request('me').then(setMe).catch(()=>setMe(null))},[])
  async function run(fn){lock(true);fail('');try{await fn()}catch(e){fail(e.message)}finally{lock(false)}}
  if(me===undefined)return <main>Opening workspace…</main>
  if(!me)return <div className="login"><form onSubmit={e=>{
    const body=fields(e)
    run(async()=>{await request(register?'auth/register':'auth/login',body);setMe(await request('me'))})
  }}><strong>haberry<em>.</em> ERP</strong><h1>{register?'Create workspace':'Welcome back'}</h1>
    {register&&<label>Workspace name<input name="workspace" required maxLength={160}/></label>}
    <Credentials/><button disabled={busy}>{register?'Create workspace':'Sign in'} →</button>
    <button type="button" className="plain" onClick={()=>{toggle(!register);fail('')}}>{register?'Use an existing account':'Create your first workspace'}</button>
    <output>{error}</output></form></div>
  const admin=me.role==='owner'
  const allowed=k=>admin||['home','self','payroll','security'].includes(k)||me.read.includes(k)||(me.role==='finance'&&['balance','cash','receipts'].includes(k))
  const kind=Object.hasOwn(labels,section)&&allowed(section)?section:'home'
  function navigate(k){fail('');router.push(k==='home'?'/':'/'+k)}
  return <div className="shell"><aside><strong>haberry<em>.</em> ERP</strong>
    {Object.entries(groups).map(([name,keys])=>keys.some(allowed)&&<details key={name} open={keys.includes(kind)}><summary>{name}</summary><nav>
      {keys.filter(allowed).map(k=><button key={k} className={kind===k?'active':''} onClick={()=>navigate(k)}>{labels[k]}</button>)}</nav></details>)}
    <button onClick={()=>run(async()=>{await request('auth/logout',{});location.reload()})}>Sign out ↗</button></aside>
    <main><header><b>{me.workspace.name}</b><select value={kind} aria-label="Go to page" onChange={e=>navigate(e.target.value)}>{Object.keys(labels).filter(allowed).map(key=><option key={key} value={key}>{labels[key]}</option>)}</select><span>{me.email} · {me.role}</span></header>
    {kind!=='home'&&<p><a href="/">Overview</a> / {labels[kind]}</p>}<h1>{labels[kind]}</h1><output role="alert">{error}</output>
    {kind==='security'?<Security {...{request,run,busy,fail}}/>:kind==='self'?<MyWork {...{request,fail,navigate,run,busy}}/>:kind==='company'?<Company {...{me,request,busy,run}}/>:kind==='balance'?<Balance {...{request,fail}}/>:kind==='payroll'?<Payroll {...{request,me,busy,run,fail}}/>:kind==='cash'?<Cash {...{request,fail}}/>:kind==='receipts'?<Receipts {...{request,fail}}/>:<Panel key={kind} {...{me,kind,admin,navigate,busy,run,fail}}/>}</main></div>
}
function Panel({me,kind:k,admin,navigate,busy,run,fail}){
  const [mode,setMode]=useState('List')
  const [data,set]=useState(null),[page,turn]=useState(1),[version,reload]=useState(0),[open,show]=useState(false),[parents,options]=useState([])
  const members=k==='members',log=k==='activity',financial=me.moneyKinds.includes(k)
  const [query,search]=useState(''),[people,directory]=useState([])
  const edit=open&&open.id?open:null
  const spec=me.fields[k]||{}
  const manage=admin||(me.write.includes(k)&&(!['task','comment','leave','timesheet'].includes(k)||me.role==='hr'&&['leave','timesheet'].includes(k)))
  const canEdit=row=>manage||k==='task'&&row.attributes.assignee===me.id
  useEffect(()=>{if(manage&&Object.values(spec).includes('member'))request('directory').then(directory).catch(e=>fail(e.message))},[])
  const parent=me.parents[k],path=members||log?k:'entries/'+k
  const cards=admin?['project','task','client','invoice']:['project','task','goal','leave']
  useEffect(()=>{
    let valid=true
    set(null)
    async function load(){
      if(k==='home')return request('overview')
      if(k==='reports')return request('reports')
      const result=await request(path+'?page='+page+query)
      return members||log?{items:result,total:result.length}:result
    }
    load().then(result=>{if(valid)set(result)}).catch(e=>{if(valid)fail(e.message)})
    return ()=>{valid=false}
  },[page,version,query])
  useEffect(()=>{
    if(!parent||!open||edit)return
    let valid=true
    async function load(){
      let items=[],p=1
      while(valid){
        const result=await request('entries/'+parent+'?page='+p++)
        items=items.concat(result.items)
        if(items.length>=result.total||!result.items.length)break
      }
      if(valid)options(items)
    }
    load().catch(e=>fail(e.message))
    return ()=>{valid=false}
  },[open])
  if(!data)return <p>Loading records…</p>
  if(k==='reports')return <Reports rows={data}/>

  if(k==='home')return <><section className="cards">{cards.map((key,i)=><button key={key} onClick={()=>navigate(key)}>{labels[key]} ↗<h2>{data[i].total}</h2></button>)}</section>
    {(admin||me.role==='finance')&&<Cash {...{request,fail}}/>}
    <h3>Latest tasks</h3>{data[1].items.slice(0,5).map(row=><article key={row.id}>{row.title}<mark>{row.status}</mark></article>)}
    {!data[1].total&&<button className="plain" onClick={()=>navigate('task')}>Create your first task →</button>}</>
  function submit(e){
    const body=fields(e)
    if(!members){
      body.attributes={}
      for(const key of Object.keys(spec)){
        const value=body['attr-'+key]
        if(value)body.attributes[key]=value
        delete body['attr-'+key]
      }
      if(!admin&&edit?.attributes?.assignee)body.attributes.assignee=edit.attributes.assignee
    }
    if(edit)body.revision=edit.revision
    if(body.lines)body.lines=JSON.parse(body.lines)
    else if(financial&&!edit)body.amount=Math.round(Number(body.amount)*100)
    if(!body.parentId)delete body.parentId
    run(async()=>{await request(edit?path+'/'+edit.id+'/content':path,body,edit?'PATCH':'POST');show(false);search('');turn(1);reload(v=>v+1)})
  }
  function transitions(row){
    if(log||members||!canEdit(row))return []
    return me.transitions[k]?.[row.status]||[]
  }
  return <>{!log&&!members&&<form className="filters" onSubmit={e=>{
      const params=new URLSearchParams(fields(e))
      if(!params.get('status'))params.delete('status')
      turn(1);search('&'+params);show(false)
    }}><input name="q" maxLength={120} defaultValue={new URLSearchParams(query).get('q')||''} placeholder="Search titles" aria-label="Search titles"/>
      <select name="status" aria-label="Status" defaultValue={new URLSearchParams(query).get('status')||''}><option value="">All statuses</option>{me.flows[k].map(s=><option key={s}>{s}</option>)}</select>
      <button>Filter</button><button className="plain" type="button" onClick={()=>{search('');turn(1);reload(v=>v+1)}}>Reset</button></form>}
    {!members&&!log&&<section className="view-buttons">
      {['List','Table',...(['task','lead','candidate','project'].includes(k)?['Board']:[]),...(Object.values(spec).some(v=>v.startsWith('date'))?['Calendar']:[])].map(v=><button key={v} className={mode===v?'':'plain'} onClick={()=>setMode(v)}>{v}</button>)}
      <button className="plain" disabled={busy||!data.total} onClick={()=>run(()=>exportRecords(path,query,k,request))}>Export filtered CSV</button>
    </section>}
    <section><span>{data.total} records {mode!=='List'&&data.total>50?' · Showing page '+page:''}</span>
    {!log&&(admin||me.write.includes(k))&&<button onClick={()=>show(!open)}>{open?'Cancel':members?'+ Add staff':'+ New record'}</button>}</section>
    {open&&<form key={edit?.id||"new"} onSubmit={submit}>{members?<><Credentials/><label>Access<select name="role">{["staff","hr","sales","finance"].map(role=><option key={role}>{role}</option>)}</select></label></>:<>
      <label>Title<input name="title" defaultValue={edit?.title} required maxLength={160}/></label>
      {parent&&!edit&&<label>{labels[parent]}<select name="parentId" required={me.required.includes(k)}><option value="">Select a record</option>{parents.map(r=><option key={r.id} value={r.id}>{r.title}</option>)}</select></label>}
      {!edit&&['invoice','estimate'].includes(k)?<Items/>:financial&&!edit&&<label>Amount in ₹<input name="amount" type="number" min="0.01" step="0.01" required/></label>}
      <div className="attributes">{Object.entries(spec).map(([key,type])=>{
        const select=type==='member'||me.choices[type]
        const props={name:'attr-'+key,defaultValue:edit?.attributes[key]||''}
        if((type==='member'&&!manage)||(edit&&k==='product'&&key==='quantity'))return null
        return <label key={key}>{pretty(key)}{select?<select {...props}><option value="">Choose</option>{type==='member'?people.map(m=><option key={m.id} value={m.id}>{m.email}</option>):me.choices[type].map(s=><option key={s}>{s}</option>)}</select>:<input {...props} type={type==='integer'?'number':type} min={type==='integer'?0:undefined} maxLength={500}/>}</label>
      })}</div>
      <label>Notes<textarea defaultValue={edit?.details} name="details" maxLength={2000}/></label></>}
      <button disabled={busy}>{'Save'}</button></form>}
    {!data.total&&<p>No records yet.</p>}
    {mode==='Table'?<TableView rows={data.items}/>:mode==='Calendar'?<CalendarView rows={data.items}/>:mode==='Board'?<Board rows={data.items} states={me.flows[k]} transitions={transitions} busy={busy} move={(row,status)=>run(async()=>{await request(path+'/'+row.id,{status},'PATCH');reload(v=>v+1)})}/>:data.items.map(row=><article key={row.id}><div><b>{row.title||row.email||row.action}</b>
      {row.created&&<p>{new Date(row.created).toLocaleString()} · {row.authorId===me.id?'You':row.authorId||row.actor}</p>}
      {Object.entries(row.attributes||{}).map(([key,value])=><p key={key}>{pretty(key)} · {people.find(m=>m.id===value)?.email||value}</p>)}
      {row.details&&<p>{row.details}</p>}{log&&<p>Record {row.entry}</p>}</div>
      {financial&&<b>{money(row.amount)}</b>}
      {k==='product'&&<Inventory {...{row,request,busy,run}} refresh={()=>reload(v=>v+1)}/>}
      {row.documentNumber&&<mark>{row.documentNumber}</mark>}
      {['invoice','estimate','proposal'].includes(k)&&<PrintDocument row={row} workspace={me.workspace}/>}
      {members&&row.role!=='owner'&&<form className="filters" onSubmit={e=>{
        const data=fields(e)
        run(async()=>{await request('company/members/'+row.id,{role:data.role,enabled:data.enabled==='on'},'PATCH');reload(v=>v+1)})
      }}><select aria-label="Access role" name="role" defaultValue={row.role}>{['staff','hr','finance','sales'].map(r=><option key={r}>{r}</option>)}</select>
      <label>Enabled<input name="enabled" type="checkbox" defaultChecked={row.enabled}/></label><button disabled={busy}>Update access</button></form>}
      {!log&&<mark>{row.status||row.role}</mark>}
      {!members&&!log&&!open&&canEdit(row)&&!row.convertedId&&!['timesheet','leave','income','expense','comment'].includes(k)&&(!financial||row.status==='Draft')&&<button className="plain" onClick={()=>{show(row);window.scrollTo(0,0)}}>Edit</button>}
      {((k==='lead'&&row.status==='Won'&&['owner','sales'].includes(me.role))||(k==='estimate'&&row.status==='Accepted'&&['owner','finance'].includes(me.role)))&&<button disabled={busy} onClick={()=>run(async()=>{await request('crm/convert/'+row.id,{});navigate(k==='lead'?'client':'invoice')})}>Convert to {k==='lead'?'client':'invoice'}</button>}
      {k==='invoice'&&row.status==='Sent'&&<form className="filters" onSubmit={e=>{
        const body=fields(e);body.amount=Math.round(Number(body.amount)*100)
        run(async()=>{await request('finance/invoices/'+row.id+'/receipts',body);reload(v=>v+1)})
      }}><b>Due {money(row.amount-row.received)}</b><input aria-label="Received rupees" name="amount" type="number" min="0.01" max={(row.amount-row.received)/100} step="0.01" required placeholder="Amount ₹"/><input name="reference" placeholder="Receipt reference" required/><button disabled={busy}>Add receipt</button></form>}
      {transitions(row).length>0&&<select disabled={busy} aria-label={'Change status of '+row.title} value="" onChange={e=>{
        const status=e.target.value
        run(async()=>{await request(path+'/'+row.id,{status},'PATCH');reload(v=>v+1)})
      }}><option value="">Move to…</option>{transitions(row).map(s=><option key={s}>{s}</option>)}</select>}</article>)}
    {!members&&!log&&data.total>50&&<section><button disabled={page===1} onClick={()=>turn(page-1)}>Previous</button>{page}<button disabled={page*50>=data.total} onClick={()=>turn(page+1)}>Next</button></section>}</>
}

function pretty(key){return key.replace(/([A-Z])/g,' $1').replace(/^./,s=>s.toUpperCase())}
function Reports({rows}){
  const total=(kind,status)=>rows.filter(r=>r.kind===kind&&(!status||r.status===status)).reduce((a,b)=>a+b.paise,0)
  function download(){
    const csv=['Kind,Status,Count,Paise,ReceivedPaise',...rows.map(r=>[r.kind,r.status,r.count,r.paise,r.received].join(','))].join('\n')
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}))
    link.download='workspace-summary.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),500)
  }
  return <><section><b>All-time totals</b><button onClick={download}>Export CSV ↓</button></section>
    <article>Paid invoices <b>{money(total('invoice','Paid'))}</b></article>
    <article>Outstanding sent invoices <b>{money(total('invoice','Sent')-rows.filter(r=>r.kind==='invoice'&&r.status==='Sent').reduce((sum,r)=>sum+r.received,0))}</b></article>
    <article>Recorded expenses <b>{money(total('expense'))}</b></article>
    <h3>Breakdown by status</h3>
    {rows.map(r=><article key={r.kind+r.status}><b>{labels[r.kind]}</b><mark>{r.status}</mark>{r.count} records {r.paise>0&&money(r.paise)}</article>)}</>
}
