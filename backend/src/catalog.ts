import { BadRequestException } from '@nestjs/common'

export const flows:Record<string,string[]>={
  lead:['New','Qualified','Won','Lost'],client:['Active','Archived'],
  project:['Planned','Active','Completed'],task:['To do','In progress','Done'],
  leave:['Requested','Approved','Rejected'],
  candidate:['Applied','Interview','Hired','Rejected'],invoice:['Draft','Sent','Paid'],
  expense:['Recorded'],asset:['Available','Assigned'],goal:['Open','Achieved'],
  department:['Active','Archived'],team:['Active','Archived'],position:['Open','Closed'],
  employee:['Onboarding','Active','Offboarded'],holiday:['Scheduled','Cancelled'],
  appointment:['Scheduled','Completed','Cancelled'],interview:['Scheduled','Passed','Rejected'],
  shift:['Scheduled','Completed','Missed'],initiative:['Planned','Active','Done'],
  milestone:['Open','Completed'],comment:['Posted'],vendor:['Active','Archived'],
  product:['Active','Archived'],estimate:['Draft','Sent','Accepted','Declined'],
  proposal:['Draft','Sent','Accepted','Declined'],income:['Recorded'],
  document:['Draft','Published','Archived'],policy:['Draft','Active','Retired'],
  tag:['Active','Archived'],article:['Draft','Published','Archived'],
  contract:['Draft','Signed','Expired'],expensePlan:['Active','Paused','Closed'],
  timesheet:['Submitted','Approved','Rejected'],purchase:['Draft','Ordered','Received'],
  review:['Scheduled','Completed'],eventType:['Active','Archived'],
  employmentType:['Active','Archived'],level:['Active','Archived']
}
export const parents:Record<string,string>={
  project:'client',task:'project',invoice:'client',expense:'project',
  team:'department',employee:'team',position:'department',candidate:'position',
  shift:'employee',interview:'candidate',initiative:'goal',milestone:'project',
  comment:'task',estimate:'client',proposal:'client',product:'vendor',contract:'client',
  income:'client',purchase:'vendor',review:'employee',appointment:'eventType',
  expensePlan:'vendor',timesheet:'project'
}
export const required=['invoice','comment','shift','interview','initiative','milestone','review','contract','estimate','proposal']
export const moneyKinds=['invoice','expense','income','estimate','purchase','expensePlan']
export const read=['project','task','leave','goal','holiday','initiative','milestone','comment','timesheet']
export const write=['task','leave','comment','timesheet']
export const personal=['leave','timesheet']
const contact={email:'email',phone:'tel',company:'text'}
const period={start:'date',end:'date'}
export const fields:Record<string,Record<string,string>>={
  lead:{...contact,source:'text',followUp:'date',probabilityPercent:'integer',dealValuePaise:'integer',expectedClose:'date'},client:{...contact,address:'text',billingAddress:'text',shippingAddress:'text',paymentTerms:'text'},vendor:contact,candidate:{...contact,source:'text',education:'text',experience:'text',skills:'text',technologies:'text',resume:'url'},
  employee:{...contact,account:'member',joined:'date',designation:'text',emergencyContact:'text',skills:'text',education:'text',experience:'text',hourlyRatePaise:'integer',billingRatePaise:'integer',costRatePaise:'integer'},task:{due:'date',priority:'priority',labels:'text',estimateMinutes:'integer',size:'text',issueType:'text',assignee:'member'},
  project:{...period,budgetPaise:'integer'},goal:{target:'integer',progress:'integer',due:'date'},
  initiative:{due:'date'},milestone:{due:'date'},invoice:{reference:'text',due:'date'},
  estimate:{validUntil:'date'},contract:period,leave:{...period,reason:'text',category:'leaveCategory',duration:'leaveDuration'},
  appointment:{at:'datetime-local',location:'text'},interview:{at:'datetime-local',location:'text'},
  shift:{start:'datetime-local',end:'datetime-local'},holiday:{date:'date'},
  expense:{reference:'text',date:'date'},income:{reference:'text',date:'date'},
  asset:{serial:'text',custodian:'member'},product:{sku:'text',barcode:'text',category:'text',quantity:'integer',reorderAt:'integer',purchasePricePaise:'integer',sellingPricePaise:'integer'},
  document:{link:'url'},expensePlan:{nextDue:'date',frequency:'frequency'},
  timesheet:{...period,minutes:'integer'},review:{date:'date'},purchase:{reference:'text'}
}
export const choices:Record<string,string[]>={leaveCategory:['Casual','Sick','Paid','Unpaid','Compensatory'],leaveDuration:['Full day','Half day'],priority:['Low','Normal','High','Urgent'],frequency:['Weekly','Monthly','Yearly']}
export function validate(kind:string,values:Record<string,string>){
  const spec=fields[kind]??{}
  for(const [key,v] of Object.entries(values)){
    const type=spec[key]
    let ok=Object.hasOwn(spec,key)&&v.length>0
    if(type==='integer')ok=ok&&/^\d{1,9}$/.test(v)
    if(type==='email')ok=ok&&/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)
    if(type==='url')ok=ok&&URL.canParse(v)&&v.startsWith('https://')
    if(type==='date'||type==='datetime-local'){
      const date=new Date(v+(type==='date'?'T00:00Z':':00Z'))
      ok=ok&&Number.isFinite(date.getTime())&&date.toISOString().slice(0,type==='date'?10:16)===v
    }
    if(choices[type])ok=ok&&choices[type].includes(v)
    if(!ok)throw new BadRequestException('Invalid field '+key)
  }
  if(kind==='leave'&&values.duration==='Half day'&&values.start!==values.end)throw new BadRequestException('Choose one date for a half day')
  if(kind==='lead'&&Number(values.probabilityPercent)>100)throw new BadRequestException('Probability cannot exceed 100')
  if(values.start&&values.end&&values.end<values.start)throw new BadRequestException('End before start')
  if(['shift','timesheet','contract','leave'].includes(kind)&&(!values.start||!values.end))throw new BadRequestException('Select both dates')
  if(kind==='leave'&&values.start.slice(0,4)!==values.end.slice(0,4))throw new BadRequestException('Split leave by calendar year')
  if(kind==='timesheet'&&!(Number(values.minutes)>0))throw new BadRequestException('Enter minutes')
}
export function nextStates(kind:string,status:string){
  if(status==='Converted')return []
  if(kind==='invoice')return status==='Draft'?['Sent']:[]
  const list=flows[kind]
  if(['leave','timesheet'].includes(kind))return status===list[0]?list.slice(1):[]
  if(['invoice','purchase'].includes(kind))return list.slice(list.indexOf(status)+1,list.indexOf(status)+2)
  return list.filter(s=>s!==status)
}
