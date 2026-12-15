'use client'
import { useEffect, useState } from 'react'

const labels={home:'Overview',project:'Projects',task:'Tasks',time:'Time tracker',goal:'Goals',lead:'Leads',client:'Clients',invoice:'Invoices',expense:'Expenses',members:'Team',leave:'Leave requests',candidate:'Recruitment',asset:'Equipment',activity:'Activity'}
Object.assign(labels,{department:'Departments',team:'Teams',position:'Positions',employee:'Employee profiles',holiday:'Holidays',appointment:'Appointments',interview:'Interviews',shift:'Shifts',initiative:'Initiatives',milestone:'Milestones',comment:'Task comments',vendor:'Vendors',product:'Inventory',estimate:'Estimates',proposal:'Proposals',income:'Income',document:'Documents',policy:'Policies',tag:'Tags',article:'Help articles',contract:'Contracts',expensePlan:'Recurring expenses',timesheet:'Timesheets',purchase:'Purchase orders',review:'Reviews',eventType:'Event types',employmentType:'Employment types',level:'Employee levels',reports:'Reports'})
const groups={
 Workspace:['home','project','task','milestone','comment','time','timesheet','goal','initiative','reports'],
 Sales:['lead','client','proposal','estimate','contract','appointment','eventType'],
 Finance:['invoice','income','expense','expensePlan','purchase'],
 People:['members','employee','department','team','position','level','employmentType','candidate','interview','review','leave','shift','holiday'],
 Resources:['asset','vendor','product','document','policy','tag','article','activity']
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
function Duration({row}){
  const [now,set]=useState(Date.now())
  useEffect(()=>{if(row.status==='Running'){const id=setInterval(()=>set(Date.now()),1000);return ()=>clearInterval(id)}},[row.status])
  const s=row.seconds+(row.status==='Running'?Math.max(0,Math.floor((now-Date.parse(row.updated))/1000)):0)
  return <b>{[Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(v=>String(v).padStart(2,'0')).join(':')}</b>
}
export default function Page(){
  const [me,setMe]=useState(),[register,toggle]=useState(false),[error,fail]=useState(''),[kind,go]=useState('home'),[busy,lock]=useState(false)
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
  const allowed=k=>admin||k==='home'||me.read.includes(k)
  function navigate(k){fail('');go(k)}
  return <div className="shell"><aside><strong>haberry<em>.</em> ERP</strong>
    {Object.entries(groups).map(([name,keys])=>keys.some(allowed)&&<nav key={name}><small>{name}</small>
      {keys.filter(allowed).map(k=><button key={k} className={kind===k?'active':''} onClick={()=>navigate(k)}>{labels[k]}</button>)}</nav>)}
    <button onClick={()=>run(async()=>{await request('auth/logout',{});location.reload()})}>Sign out ↗</button></aside>
    <main><header><b>{me.workspace.name}</b><span>{me.email} · {me.role}</span></header>
    <h1>{labels[kind]}</h1><output role="alert">{error}</output>
    <Panel key={kind} {...{me,kind,admin,navigate,busy,run,fail}}/></main></div>
}
function Panel({me,kind:k,admin,navigate,busy,run,fail}){
  const [data,set]=useState(null),[page,turn]=useState(1),[version,reload]=useState(0),[open,show]=useState(false),[parents,options]=useState([])
  const members=k==='members',log=k==='activity',financial=me.moneyKinds.includes(k)
  const [query,search]=useState(''),[people,directory]=useState([])
  const edit=open&&open.id?open:null
  const spec=me.fields[k]||{}
  useEffect(()=>{if(admin&&Object.values(spec).includes('member'))request('members').then(directory).catch(e=>fail(e.message))},[])
  const parent=me.parents[k],path=members||log?k:'entries/'+k
  const cards=admin?['project','task','client','invoice']:['project','task','time','leave']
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
    <div className="banner"><small>TIME TRACKER</small><h2>Track your next work session.</h2><button onClick={()=>navigate('time')}>Open tracker →</button></div>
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
    if(financial&&!edit)body.amount=Math.round(Number(body.amount)*100)
    if(!body.parentId)delete body.parentId
    run(async()=>{await request(edit?path+'/'+edit.id+'/content':path,body,edit?'PATCH':'POST');show(false);search('');turn(1);reload(v=>v+1)})
  }
  function transitions(row){
    if(log||members||(!admin&&!['task','time'].includes(k))||(k==='time'&&row.authorId!==me.id))return []
    return me.transitions[k][row.status]||[]
  }
  return <>{!log&&!members&&<form className="filters" onSubmit={e=>{
      const params=new URLSearchParams(fields(e))
      if(!params.get('status'))params.delete('status')
      turn(1);search('&'+params);show(false)
    }}><input name="q" maxLength={120} defaultValue={new URLSearchParams(query).get('q')||''} placeholder="Search titles" aria-label="Search titles"/>
      <select name="status" aria-label="Status" defaultValue={new URLSearchParams(query).get('status')||''}><option value="">All statuses</option>{me.flows[k].map(s=><option key={s}>{s}</option>)}</select>
      <button>Filter</button><button className="plain" type="button" onClick={()=>{search('');turn(1);reload(v=>v+1)}}>Reset</button></form>}
    <section><span>{data.total} records</span>
    {!log&&(admin||me.write.includes(k))&&<button onClick={()=>show(!open)}>{open?'Cancel':k==='time'?'+ Start timer':members?'+ Add staff':'+ New record'}</button>}</section>
    {open&&<form key={edit?.id||"new"} onSubmit={submit}>{members?<Credentials/>:<>
      <label>Title<input name="title" defaultValue={edit?.title} required maxLength={160}/></label>
      {parent&&!edit&&<label>{labels[parent]}<select name="parentId" required={me.required.includes(k)}><option value="">Select a record</option>{parents.map(r=><option key={r.id} value={r.id}>{r.title}</option>)}</select></label>}
      {financial&&!edit&&<label>Amount in ₹<input name="amount" type="number" min="0.01" step="0.01" required/></label>}
      <div className="attributes">{Object.entries(spec).map(([key,type])=>{
        const select=type==='member'||me.choices[type]
        const props={name:'attr-'+key,defaultValue:edit?.attributes[key]||''}
        if(type==='member'&&!admin)return null
        return <label key={key}>{pretty(key)}{select?<select {...props}><option value="">Choose</option>{type==='member'?people.map(m=><option key={m.id} value={m.id}>{m.email}</option>):me.choices[type].map(s=><option key={s}>{s}</option>)}</select>:<input {...props} type={type==='integer'?'number':type} min={type==='integer'?0:undefined} maxLength={500}/>}</label>
      })}</div>
      <label>Notes<textarea defaultValue={edit?.details} name="details" maxLength={2000}/></label></>}
      <button disabled={busy}>{k==='time'?'Start tracking':'Save'}</button></form>}
    {!data.total&&<p>No records yet.</p>}
    {data.items.map(row=><article key={row.id}><div><b>{row.title||row.email||row.action}</b>
      {row.created&&<p>{new Date(row.created).toLocaleString()} · {row.authorId===me.id?'You':row.authorId||row.actor}</p>}
      {Object.entries(row.attributes||{}).map(([key,value])=><p key={key}>{pretty(key)} · {people.find(m=>m.id===value)?.email||value}</p>)}
      {row.details&&<p>{row.details}</p>}{log&&<p>Record {row.entry}</p>}</div>
      {financial&&<b>{money(row.amount)}</b>}{k==='time'&&<Duration row={row}/>}
      {!log&&<mark>{row.status||row.role}</mark>}
      {!members&&!log&&!open&&(admin||k==='task')&&!['time','timesheet','leave','income','expense','comment'].includes(k)&&(!financial||row.status==='Draft')&&<button className="plain" onClick={()=>{show(row);window.scrollTo(0,0)}}>Edit</button>}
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
    const csv=['Kind,Status,Count,Paise,Seconds',...rows.map(r=>[r.kind,r.status,r.count,r.paise,r.seconds].join(','))].join('\n')
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}))
    link.download='workspace-summary.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),500)
  }
  return <><section><b>All-time totals</b><button onClick={download}>Export CSV ↓</button></section>
    <article>Paid invoices <b>{money(total('invoice','Paid'))}</b></article>
    <article>Outstanding sent invoices <b>{money(total('invoice','Sent'))}</b></article>
    <article>Recorded expenses <b>{money(total('expense'))}</b></article>
    <h3>Breakdown by status</h3>
    {rows.map(r=><article key={r.kind+r.status}><b>{labels[r.kind]}</b><mark>{r.status}</mark>{r.count} records {r.paise>0&&money(r.paise)}{r.kind==='time'&&Math.floor(r.seconds/60)+' min banked'}</article>)}</>
}
