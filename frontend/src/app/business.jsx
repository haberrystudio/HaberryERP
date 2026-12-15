import {useState,useEffect} from 'react'
const money=v=>new Intl.NumberFormat('en-IN',{currency:'INR',style:'currency'}).format(v/100)
const monthNow=()=>new Date().toISOString().slice(0,7)
export function Payroll({request,me,busy,run,fail}){
  const [rows,set]=useState([]),[people,directory]=useState([]),[view,select]=useState(monthNow)
  const prepare=['owner','hr'].includes(me.role)
  async function refresh(){set(await request('payroll'))}
  useEffect(()=>{refresh().catch(e=>fail(e.message));if(prepare)request('directory').then(directory).catch(e=>fail(e.message))},[])
  function update(row,status,reference){
    run(async()=>{await request('payroll/'+row.id,{status,reference},'PATCH');await refresh()})
  }
  return <><section><b>{me.workspace.name} · Monthly payslips</b><input type="month" aria-label="Salary month" value={view} onChange={e=>select(e.target.value)}/></section>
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
