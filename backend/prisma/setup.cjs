require('dotenv/config')
const {PrismaClient}=require('@prisma/client')
const db=new PrismaClient()
const unique=(name,key,partialFilterExpression)=>({name,key,unique:true,...(partialFilterExpression?{partialFilterExpression}:{})})
const index=(name,key)=>({name,key})
const string={$type:'string'}
const indexes={
  Workspace:[], DocumentCounter:[],
  Member:[unique('email',{email:1}),index('members',{workspaceId:1})],
  Session:[unique('session',{id:1}),index('expires',{memberId:1,expires:1})],
  LoginRecord:[index('history',{memberId:1,created:1})],
  Entry:[index('entries',{workspaceId:1,kind:1,created:1}),
    index('assigned',{workspaceId:1,assignedTo:1}),
    unique('one_timer',{authorId:1},{kind:'time',status:'Running'}),
    unique('one_profile',{workspaceId:1,accountId:1},{accountId:string}),
    unique('billing_number',{workspaceId:1,documentNumber:1},{documentNumber:string})],
  Event:[index('audit',{workspaceId:1,created:1})],
  Payslip:[unique('active_pay',{workspaceId:1,memberId:1,month:1},{status:{$in:['Draft','Approved','Paid']}}),
    unique('payment',{workspaceId:1,reference:1},{reference:string}),index('monthly',{workspaceId:1,month:1})],
  Receipt:[unique('receipt',{workspaceId:1,reference:1}),index('invoice',{workspaceId:1,invoiceId:1})],
  StockMove:[unique('movement',{workspaceId:1,reference:1}),index('stock',{workspaceId:1,productId:1,created:1})],
  SalaryRate:[unique('rates',{workspaceId:1,memberId:1,effective:1})]
}
async function setup(){
  const url=new URL(process.env.DATABASE_URL)
  if(!['mongodb:','mongodb+srv:'].includes(url.protocol)||!/^\/[\w-]+$/.test(url.pathname)||['/admin','/local','/config'].includes(url.pathname)) throw Error('Use a dedicated MongoDB database')
  const existing=await db.$runCommandRaw({listCollections:1,nameOnly:true,authorizedCollections:true})
  for(const [collection,list] of Object.entries(indexes)){
    if(!list.length&&existing.cursor.firstBatch.some(c=>c.name===collection))continue
    const result=await db.$runCommandRaw(list.length?{createIndexes:collection,indexes:list}:{create:collection})
    if(result.ok!==1&&result.code!==48)throw Error('Index setup failed on '+collection)
  }
}
setup().catch(e=>{console.error('MongoDB setup failed. Check database name, credentials, network access and indexes.',e.code||e.name);process.exitCode=1}).finally(()=>db.$disconnect())
