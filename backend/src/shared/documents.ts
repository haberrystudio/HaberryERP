import {Prisma} from '@prisma/client'

export function indexed(kind:string, fields:Record<string,string>){
  return {
    accountId:kind==='employee'?fields.account||null:null,
    assignedTo:kind==='task'?fields.assignee||null:null,
    leaveStart:kind==='leave'?fields.start||null:null,
    leaveEnd:kind==='leave'?fields.end||null:null
  }
}

export async function documentFields(tx:Prisma.TransactionClient,workspaceId:string,kind:string,parentId?:string|null){
  if(!['invoice','estimate','proposal'].includes(kind))return {}
  const id=workspaceId+':'+kind
  const {counter}=await tx.documentCounter.upsert({where:{id},create:{id,counter:1},update:{counter:{increment:1}}})
  const client=parentId?await tx.entry.findFirst({where:{id:parentId,workspaceId,kind:'client'}}):null
  const fields=client?.attributes as Record<string,string>
  return {
    documentNumber:kind.slice(0,3).toUpperCase()+'-'+counter,
    customer:client?{name:client.title,email:fields.email??null,address:fields.billingAddress??fields.address??null}:{}
  }
}
