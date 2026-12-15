import {useEffect,useState} from 'react'
export default function Security({request,run,busy,fail}){
  const [data,set]=useState(null)
  useEffect(()=>{request('security').then(set).catch(e=>fail(e.message))},[])
  return <>
    <form onSubmit={event=>{
      event.preventDefault()
      const body=Object.fromEntries(new FormData(event.currentTarget))
      run(async()=>{await request('security/password',body);location.assign('/')})
    }}>
      <h3>Change password</h3>
      <label>Current password<input name="current" type="password" autoComplete="current-password" required minLength={12} maxLength={128}/></label>
      <label>New password<input name="replacement" type="password" autoComplete="new-password" required minLength={12} maxLength={128}/></label>
      <button disabled={busy}>Change password and sign out everywhere</button>
    </form>
    <h3>Active sessions</h3>
    {data?.sessions.map(s=><article key={s.id}>
      <div>{new Date(s.created).toLocaleString()}<p>Expires {new Date(s.expires).toLocaleString()}</p></div>
      {s.current?<mark>This browser</mark>:<button disabled={busy} onClick={()=>run(async()=>{await request('security/revoke',{id:s.id});set(await request('security'))})}>Sign out session</button>}
    </article>)}
    <h3>Recent successful sign-ins</h3>
    {data?.history.map((h,i)=><p key={i}>{new Date(h.created).toLocaleString()}</p>)}
  </>
}
