import {db} from './database'

export function indexed(kind:string, fields:Record<string,string>){
  return {
    accountId:kind==='employee'?fields.account||null:null,
    assignedTo:kind==='task'?fields.assignee||null:null,
    leaveStart:kind==='leave'?fields.start||null:null,
    leaveEnd:kind==='leave'?fields.end||null:null
  }
}

export async function documentFields(workspaceId:string,kind:string,parentId?:string|null){
  if(!['invoice','estimate','proposal'].includes(kind))return {}
  const id=workspaceId+':'+kind
  const {counter}=await db.documentCounter.findOneAndUpdate({_id:id},{$inc:{counter:1}},{upsert:true,new:true}).orFail()
  const client=parentId?await db.entry.findOne({_id:parentId,workspaceId,kind:'client'}):null
  const fields=client?.attributes as Record<string,string>
  return {
    documentNumber:kind.slice(0,3).toUpperCase()+'-'+counter,
    customer:client?{name:client.title,email:fields.email??null,address:fields.billingAddress??fields.address??null}:{}
  }
}
