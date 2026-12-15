import {useState,useEffect} from 'react'
const money=v=>new Intl.NumberFormat('en-IN',{currency:'INR',style:'currency'}).format(v/100)
const monthNow=()=>new Date().toISOString().slice(0,7)
export function Payroll({request,me,busy,run,fail}){
  const [rows,set]=useState([]),[people,directory]=useState([]),[view,select]=useState(monthNow)
  const [rates,updateRates]=useState([]),[notice,notify]=useState('')
  const prepare=['owner','hr'].includes(me.role)
  async function refresh(){set(await request('payroll'))}
  useEffect(()=>{refresh().catch(e=>fail(e.message));if(prepare){request('directory').then(directory).catch(e=>fail(e.message));request('payroll/rates').then(updateRates).catch(e=>fail(e.message))}},[])
  function update(row,status,reference){
    run(async()=>{await request('payroll/'+row.id,{status,reference},'PATCH');await refresh()})
  }
  return <><section><b>{me.workspace.name} · Monthly payslips</b><input type="month" aria-label="Salary month" value={view} onChange={e=>select(e.target.value)}/></section>
    {prepare&&<details><summary>Recurring salaries and monthly drafts</summary>
      <form onSubmit={e=>{
        e.preventDefault()
        const form=e.currentTarget
        const body=Object.fromEntries(new FormData(form))
        for(const k of ['base','allowances','deductions'])body[k]=Math.round(Number(body[k])*100)
        run(async()=>{await request('payroll/rates',body);updateRates(await request('payroll/rates'));form.reset()})
      }}>
        <label>Employee<select name="memberId" required><option value="">Select account</option>{people.filter(m=>m.enabled).map(m=><option key={m.id} value={m.id}>{m.email}</option>)}</select></label>
        <label>Effective month<input name="effective" type="month" required defaultValue={view}/></label>
        <div className="attributes">{['base','allowances','deductions'].map(k=><label key={k}>{k} (₹)<input name={k} type="number" step="0.01" min={k==='base'?0.01:0} required defaultValue={k==='base'?'':0}/></label>)}</div>
        <button disabled={busy}>Save salary revision</button>
      </form>
      {rates.map(r=><article key={r.id}>{people.find(p=>p.id===r.memberId)?.email} · {r.effective}<b>{money(r.base+r.allowances-r.deductions)} net</b></article>)}
      <button disabled={busy||!view} onClick={()=>run(async()=>{
        const result=await request('payroll/generate',{month:view})
        notify(result.created+' new drafts for '+view)
        await refresh()
      })}>Generate missing drafts for {view}</button><p>{notice}</p>
    </details>}
    <button className="plain" onClick={()=>{
      const data=rows.filter(r=>r.month===view).map(r=>[r.memberId,r.month,r.status,r.base,r.allowances,r.bonus,r.deductions,r.net].join(','))
      const link=document.createElement('a')
      link.href=URL.createObjectURL(new Blob([['Member ID,Month,Status,Base paise,Allowance paise,Bonus paise,Deduction paise,Net paise',...data].join('\n')],{type:'text/csv'}))
      link.download='payroll-'+view+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
    }}>Export visible month</button>
    {prepare&&<details><summary>Prepare salary for {view}</summary>
      <form onSubmit={e=>{
        e.preventDefault()
        const form=e.currentTarget
        const data=Object.fromEntries(new FormData(form))
        for(const key of ['base','allowances','bonus','deductions'])data[key]=Math.round(Number(data[key])*100)
        run(async()=>{await request('payroll',{...data,month:view});form.reset();await refresh()})
      }}>
      <label>Employee<select name="memberId" required><option value="">Select account</option>{people.map(m=><option key={m.id} value={m.id}>{m.email}</option>)}</select></label>
      <div className="attributes">{['base','allowances','bonus','deductions'].map(key=><label key={key}>{key} (₹)<input name={key} type="number" step="0.01" min={key==='base'?0.01:0} defaultValue={key==='base'?'':0} required/></label>)}</div>
      <button disabled={busy}>Create draft</button></form></details>}
    {!rows.some(r=>r.month===view)&&<p>No payslips for this month.</p>}
    {rows.filter(r=>r.month===view).map(r=><article className="slip" key={r.id}><div>
      <b>{r.email} · {r.month}</b><p>Basic {money(r.base)} · Allowances {money(r.allowances)} · Bonus {money(r.bonus)} · Deductions {money(r.deductions)}</p>
      {r.reference&&<p>{r.reference} · {new Date(r.paidAt).toLocaleDateString()}</p>}
      <h3>Net pay {money(r.net)}</h3></div><mark>{r.status}</mark>
      {r.status==='Draft'&&me.role==='owner'&&<button disabled={busy} onClick={()=>update(r,'Approved')}>Approve</button>}
      {r.status==='Draft'&&prepare&&<button className="plain" disabled={busy} onClick={()=>update(r,'Cancelled')}>Cancel draft</button>}
      {r.status==='Approved'&&['owner','finance'].includes(me.role)&&<form className="filters" onSubmit={e=>{e.preventDefault();update(r,'Paid',e.currentTarget.reference.value)}}>
        <input name="reference" required placeholder="Payment reference"/><button disabled={busy}>Record payment</button></form>}
      {['Approved','Paid'].includes(r.status)&&<button className="plain" onClick={e=>{
        const card=e.currentTarget.closest('article');card.classList.add('printable')
        window.print();card.classList.remove('printable')
      }}>Print payslip</button>}
    </article>)}</>
}
export function Cash({request,fail}){
  const [month,change]=useState(monthNow),[data,set]=useState(null)
  useEffect(()=>{let active=true;set(null);if(month)request('finance/summary?month='+month).then(x=>{if(active)set(x)}).catch(e=>fail(e.message));return ()=>{active=false}},[month])
  const series=data?[['Collections',data.receipts],['Other income',data.income],['Expenses',data.expenses],['Net salaries',data.payroll]]:[]
  const peak=Math.max(...series.map(x=>x[1]),1)
  return <><section><b>Income & expenses</b><input aria-label="Report month" type="month" value={month} onChange={e=>change(e.target.value)}/></section>
    {data&&<div className="summary"><div className="graph"><small>MONTHLY CASH FLOW · UTC</small>
      {series.map(([name,v],i)=><div className="bar" key={name}><span>{name}</span><div><i style={{width:v/peak*100+'%',background:['#366ee7','#13b886','#ff6958','#f6b720'][i]}}/></div><b>{money(v)}</b></div>)}
      <section>Net cash flow <b>{money(data.net)}</b></section></div>
      <div className="graph"><small>OPEN RECEIVABLES · ALL MONTHS</small><h2>{money(data.outstanding)}</h2><p>Unpaid balance on sent invoices</p><hr/><small>ACTIVE EMPLOYEES NOW</small><h2>{data.employees}</h2></div></div>}</>
}
export function Receipts({request,fail}){
  const [rows,set]=useState([])
  useEffect(()=>{request('finance/receipts').then(set).catch(e=>fail(e.message))},[])
  return <>{!rows.length&&<p>No payments recorded.</p>}{rows.map(r=><article key={r.id}><div><b>{r.reference}</b><p>Invoice {r.invoiceId} · {new Date(r.created).toLocaleDateString()}</p></div>{money(r.amount)}</article>)}</>
}

export function Company({me,request,run,busy}){
  const profile=me.workspace.profile
  return <form onSubmit={e=>{
    e.preventDefault()
    const data=Object.fromEntries(new FormData(e.currentTarget))
    run(async()=>{await request('company',data,'PATCH');location.reload()})
  }}><label>Company name<input name="name" defaultValue={me.workspace.name} required/></label>
  {['address','registration','phone','email'].map(key=><label key={key}>{key}<input name={key} defaultValue={profile[key]||''}/></label>)}
  <label>Fiscal year starts<select name="fiscalStart" defaultValue={profile.fiscalStart||'04'}>
  {Array.from({length:12},(_,i)=><option key={i} value={String(i+1).padStart(2,'0')}>{new Date(2026,i,1).toLocaleString('en',{month:'long'})}</option>)}
  </select></label><button disabled={busy}>Save company</button></form>
}
export function Balance({request,fail}){
  const [rows,set]=useState([])
  useEffect(()=>{request('finance/trial-balance').then(set).catch(e=>fail(e.message))},[])
  const total=key=>money(rows.reduce((sum,r)=>sum+r[key],0))
  return <div className="graph"><h3>All-time trial balance</h3><table style={{width:'100%',textAlign:'right'}}>
    <thead><tr><th align="left">Account</th><th>Debit</th><th>Credit</th></tr></thead>
    <tbody>{rows.map(r=><tr key={r.account}><td align="left">{r.account}</td><td>{money(r.debit)}</td><td>{money(r.credit)}</td></tr>)}</tbody>
    <tfoot><tr><th align="left">Total</th><th>{total('debit')}</th><th>{total('credit')}</th></tr></tfoot></table></div>
}

export function MyWork({request,fail,navigate,run,busy}){
  const [data,set]=useState(null)
  useEffect(()=>{request('hr/self').then(set).catch(e=>fail(e.message))},[])
  if(!data)return <p>Loading your work…</p>
  const {profile,tasks,shifts,leave}=data
  return <>
  <section><b>{profile?profile.title+' · '+(profile.attributes.designation||profile.status):'My workspace'}</b><button onClick={()=>navigate('payroll')}>View payslips</button></section>
  <h3>Assigned to me · {tasks.length}</h3>
  {tasks.map(row=><article key={row.id}><div><b>{row.title}</b><p>{row.attributes.priority} {row.attributes.due&&'Due '+row.attributes.due}</p></div><mark>{row.status}</mark>
    <button disabled={busy} onClick={()=>run(async()=>{
      await request('entries/task/'+row.id,{status:row.status==='To do'?'In progress':'Done'},'PATCH')
      set(await request('hr/self'))
    })}>{row.status==='To do'?'Start':'Complete'}</button></article>)}
  <h3>Shifts</h3>
  {shifts.length===0&&<p>No shifts scheduled.</p>}
  {shifts.map((r,i)=><article key={i}>{r.title}<span>{r.attributes.start} – {r.attributes.end}</span><mark>{r.status}</mark></article>)}
  <section><h3>My leave</h3><button onClick={()=>navigate('leave')}>Request leave</button></section>
  {leave.map(r=><article key={r.id}>{r.title}<span>{r.attributes.start} – {r.attributes.end}</span><mark>{r.status}</mark></article>)}
  </>
}
