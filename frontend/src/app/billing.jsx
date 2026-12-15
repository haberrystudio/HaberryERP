import {useState} from 'react'
const money=p=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(p/100)
const blank=()=>({description:'',quantity:1,unit:0,discount:0,taxBps:0})
function price(l){
  const base=l.unit*l.quantity-l.discount
  return base+Math.round(base*l.taxBps/10000)
}
export function Items(){
  const [lines,set]=useState([blank()])
  function update(i,key,value){set(lines.map((l,n)=>n===i?{...l,[key]:value}:l))}
  return <fieldset><legend>Line items</legend>
    {lines.map((l,i)=><div key={i} className="my-3 grid gap-2 rounded-lg bg-slate-50 p-3 sm:grid-cols-2 lg:grid-cols-5">
      <label>Description<input value={l.description} onChange={e=>update(i,'description',e.target.value)} required maxLength={250}/></label>
      <label>Qty<input type="number" min="1" max="100000" required defaultValue={1} onChange={e=>update(i,'quantity',Number(e.target.value))}/></label>
      {['unit','discount','taxBps'].map((k,n)=><label key={k}>{['Unit price ₹','Line discount ₹','Tax %'][n]}
        <input type="number" step="0.01" min="0" required max={n===2?100:21474836.47} defaultValue={0} onChange={e=>update(i,k,Math.round(Number(e.target.value)*100))}/></label>)}
      <b>{money(price(l))}</b>
    </div>)}
    <input name="lines" type="hidden" value={JSON.stringify(lines)}/>
    <section><button type="button" disabled={lines.length>=100} onClick={()=>set([...lines,blank()])}>Add line</button>
      <button type="button" disabled={lines.length===1} onClick={()=>set(lines.slice(0,-1))}>Remove last</button>
      <b>Total {money(lines.reduce((v,l)=>v+price(l),0))}</b></section>
  </fieldset>
}
export function PrintDocument({row,workspace}){
  const [visible,set]=useState(false)
  return <><button className="plain" onClick={()=>set(!visible)}>{visible?'Close preview':'Preview / PDF'}</button>
  {visible&&<div className="paper">
    <section><b>{workspace.name}</b><small>{row.documentNumber||row.id}</small></section>
    <p>{workspace.profile.address} {workspace.profile.email}</p>
    <h2>{row.kind.toUpperCase()} · {row.title}</h2>
    <p>{new Date(row.created).toLocaleDateString()} · {row.status} · {row.attributes.due||row.attributes.validUntil}</p>
    <h3>{row.customer.name}</h3><p>{row.customer.address} {row.customer.email}</p>
    <p className="whitespace-pre-wrap">{row.details}</p>
    {row.lines.length>0&&<table><thead><tr>{['Description','Qty','Unit','Discount','Tax','Total'].map(v=><th key={v}>{v}</th>)}</tr></thead>
    <tbody>{row.lines.map((l,i)=><tr key={i}><td>{l.description}</td><td>{l.quantity}</td><td>{money(l.unit)}</td><td>{money(l.discount)}</td><td>{l.taxBps/100}%</td><td>{money(price(l))}</td></tr>)}</tbody></table>}
    {row.amount>0&&<h3>Total {money(row.amount)}</h3>}
    {row.kind==='invoice'&&<p>Received {money(row.received)} · Remaining {money(row.amount-row.received)}</p>}
    <button onClick={e=>{const card=e.currentTarget.closest('article');card.classList.add('printable','document-print');window.print();card.classList.remove('printable','document-print')}}>Print or save PDF</button>
  </div>}</>
}
