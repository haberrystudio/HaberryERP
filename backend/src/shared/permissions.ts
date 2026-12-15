import { read,write } from '../catalog'
const rights:Record<string,string[]>={
 hr:['employee','team','department','position','employmentType','level','candidate','interview','leave','review','shift','holiday','policy','timesheet'],
 finance:['invoice','expense','income','expensePlan','purchase','vendor','estimate','client'],
 sales:['lead','client','appointment','eventType','contract','proposal','estimate']
}
export const manages=(role:string,k:string)=>role==='owner'||!!rights[role]?.includes(k)
export const access=(role:string)=>({
 read:[...new Set([...read,...(rights[role]??[])])],
 write:[...new Set([...write,...(rights[role]??[])])]
})
