import {useState} from 'react'

export function Board({rows,states,transitions,move,busy}){
  const columns=[...new Set([...states,...rows.map(r=>r.status)])]
  return <div className="lanes">{columns.map(status=>{
    const cards=rows.filter(row=>row.status===status)
    return <div className="lane" key={status} onDragOver={e=>e.preventDefault()} onDrop={e=>{
      e.preventDefault()
      const row=rows.find(r=>r.id===e.dataTransfer.getData('text/plain'))
      if(row&&!busy&&transitions(row).includes(status))move(row,status)
    }}>
      <section><b>{status}</b><mark>{cards.length}</mark></section>
      {cards.map(row=><article key={row.id} draggable={!busy&&transitions(row).length>0}
        onDragStart={e=>e.dataTransfer.setData('text/plain',row.id)}>
        <div><b>{row.title}</b>
        <p>{row.attributes.priority} {row.attributes.due||row.attributes.followUp||row.attributes.start}</p>
        {row.details&&<p>{row.details.slice(0,150)}</p>}</div>
        {transitions(row).length>0&&<select disabled={busy} aria-label={'Move '+row.title} value="" onChange={e=>move(row,e.target.value)}>
          <option value="">Move to…</option>{transitions(row).map(s=><option key={s}>{s}</option>)}</select>}
      </article>)}
    </div>
  })}</div>
}

function grid(rows){
  const keys=[...new Set(rows.flatMap(row=>Object.keys(row.attributes)))]
  return rows.map(row=>({id:row.id,title:row.title,status:row.status,details:row.details,parentId:row.parentId,
    created:row.created,amountPaise:row.amount,receivedPaise:row.received,...Object.fromEntries(keys.map(k=>[k,row.attributes[k]||'']))}))
}
export function TableView({rows}){
  const [hidden,hide]=useState(['parentId','id','created','receivedPaise','amountPaise'])
  const [order,sort]=useState('title')
  const data=grid(rows)
  const columns=Object.keys(data[0]||{})
  const active=columns.filter(k=>!hidden.includes(k))
  return <div className="graph overflow-auto">
    <details><summary>Choose columns</summary><section>{columns.map(k=><label key={k}>
      <input type="checkbox" checked={!hidden.includes(k)} onChange={()=>hide(hidden.includes(k)?hidden.filter(x=>x!==k):[...hidden,k])}/>{k}
    </label>)}</section></details>
    <table className="w-full text-left"><thead><tr>{active.map(k=><th key={k}><button className="plain" onClick={()=>sort(k)}>{k}{order===k?' ↑':''}</button></th>)}</tr></thead>
    <tbody>{data.sort((a,b)=>String(a[order]).localeCompare(String(b[order]),undefined,{numeric:true})).map(row=><tr key={row.id}>{active.map(k=><td className="p-3 border-b border-slate-200" key={k}>{row[k]}</td>)}</tr>)}</tbody></table>
  </div>
}
export function CalendarView({rows}){
  const [month,choose]=useState(()=>new Date().toISOString().slice(0,7))
  const [year,m]=month.split('-').map(Number)
  const days=month?new Date(year,m,0).getDate():0
  return <div className="graph overflow-auto">
    <input aria-label="Calendar month" type="month" value={month} onChange={e=>choose(e.target.value)}/>
    <div className="calendar">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=><b key={d}>{d}</b>)}
    {Array.from({length:days},(_,n)=>{
      const day=month+'-'+String(n+1).padStart(2,'0')
      return <div key={day} style={n?{}:{gridColumnStart:new Date(year,m-1,1).getDay()+1}}>{n+1}
        {rows.filter(({attributes:a})=>{
          const start=(a.start||a.at||a.date||a.due||a.followUp||a.nextDue||'').slice(0,10)
          return start&&start<=day&&(a.end||start).slice(0,10)>=day
        }).map(row=><p key={row.id}>{row.title} · {row.status}</p>)}
      </div>
    })}</div></div>
}
export async function exportRecords(path,query,name,request){
  const rows=[]
  for(let page=1;;page++){
    const result=await request(path+'?page='+page+query)
    rows.push(...result.items)
    if(!result.items.length||rows.length>=result.total)break
  }
  const data=grid(rows)
  if(!data.length)return
  const keys=Object.keys(data[0])
  function cell(value){
    let s=String(value??'')
    if(/^\s*[=+@-]/.test(s))s="'"+s
    return '"'+s.replaceAll('"','""')+'"'
  }
  const csv=[keys,...data.map(r=>keys.map(k=>r[k]))].map(row=>row.map(cell).join(',')).join('\r\n')
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}))
  link.download=name+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
