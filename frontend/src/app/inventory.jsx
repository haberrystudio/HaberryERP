import {useState} from 'react'
export default function Inventory({row,request,busy,run,refresh}){
  const [moves,set]=useState(null)
  const path='inventory/'+row.id+'/movements'
  return <>
    {Number(row.attributes.quantity||0)<=Number(row.attributes.reorderAt??-1)&&<mark>Low stock</mark>}
    <button onClick={()=>run(async()=>set(moves?null:await request(path)))}>{moves?'Close':'Stock movements'}</button>
    {moves&&<div style={{flexBasis:'100%'}}>
      {row.status==='Active'&&<form onSubmit={e=>{
        e.preventDefault()
        const body=Object.fromEntries(new FormData(e.currentTarget))
        body.delta=Number(body.delta)
        run(async()=>{await request(path,body);refresh()})
      }}>
        <label>Units received (+) or issued (-)<input type="number" name="delta" required/></label>
        <label>Reason<input name="reason" required maxLength={160}/></label>
        <label>Unique reference<input name="reference" required maxLength={160}/></label>
        <button disabled={busy}>Post movement</button>
      </form>}
      {moves.map(m=><article key={m.id}><b>{m.delta>0?'+':''}{m.delta} units · Balance {m.balance}</b>
        <span>{m.reason} · {m.reference} · {new Date(m.created).toLocaleString()}</span></article>)}
    </div>}
  </>
}
