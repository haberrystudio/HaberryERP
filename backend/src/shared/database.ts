import {databaseOptions, startupMessage, StartupError} from './startup'
import mongoose, {Schema} from 'mongoose'
import {randomUUID} from 'node:crypto'

mongoose.set('transactionAsyncLocalStorage',true)
const options = {versionKey:false,id:false,minimize:false,strict:'throw',
  toJSON:{virtuals:true,transform(_doc:unknown, obj:Record<string,unknown>){delete obj._id;return obj}}
} as const


const workspaceSchema = new Schema({
  _id: {type:String,default:()=>randomUUID(),required:true},
  profile: {type:Schema.Types.Mixed,default:()=>({}),required:true},
  name: {type:String,required:true},
}, {...options,id:true,collection:'Workspace'})
const workspace = mongoose.model('Workspace',workspaceSchema)

const memberSchema = new Schema({
  _id: {type:String,default:()=>randomUUID(),required:true},
  lockVersion: {type:Number,default:0,required:true},
  enabled: {type:Boolean,default:true,required:true},
  email: {type:String,required:true},
  password: {type:String,required:true},
  role: {type:String,required:true},
  workspaceId: {type:String,required:true},
}, {...options,id:true,collection:'Member'})
memberSchema.index({"email":1},{"name":"email","unique":true})
memberSchema.index({"workspaceId":1},{"name":"members"})
const member = mongoose.model('Member',memberSchema)

const loginRecordSchema = new Schema({
  _id: {type:String,default:()=>randomUUID(),required:true},
  memberId: {type:String,required:true},
  created: {type:Date,default:Date.now,required:true},
}, {...options,id:true,collection:'LoginRecord'})
loginRecordSchema.index({"memberId":1,"created":1},{"name":"history"})
const loginRecord = mongoose.model('LoginRecord',loginRecordSchema)

const sessionSchema = new Schema({
  id: {type:String,default:()=>randomUUID(),required:true},
  created: {type:Date,default:Date.now,required:true},
  _id: {type:String,required:true},
  memberId: {type:String,required:true},
  expires: {type:Date,required:true},
}, {...options,id:false,collection:'Session'})
sessionSchema.index({"id":1},{"name":"session","unique":true})
sessionSchema.index({"memberId":1,"expires":1},{"name":"expires"})
const session = mongoose.model('Session',sessionSchema)

const entrySchema = new Schema({
  _id: {type:String,default:()=>randomUUID(),required:true},
  workspaceId: {type:String,required:true},
  authorId: {type:String,required:true},
  kind: {type:String,required:true},
  title: {type:String,required:true},
  details: {type:String,default:""},
  status: {type:String,required:true},
  parentId: {type:String,default:null},
  accountId: {type:String,default:null},
  assignedTo: {type:String,default:null},
  leaveStart: {type:String,default:null},
  leaveEnd: {type:String,default:null},
  attributes: {type:Schema.Types.Mixed,default:()=>({}),required:true},
  seconds: {type:Number,default:0,required:true},
  convertedId: {type:String,default:null},
  documentNumber: {type:String,default:null},
  lines: {type:Schema.Types.Mixed,default:()=>[],required:true},
  customer: {type:Schema.Types.Mixed,default:()=>({}),required:true},
  received: {type:Number,default:0,required:true},
  revision: {type:Number,default:0,required:true},
  amount: {type:Number,required:true},
  created: {type:Date,default:Date.now,required:true},
  updated: {type:Date,default:Date.now,required:true},
}, {...options,id:true,timestamps:{createdAt:false,updatedAt:'updated'},collection:'Entry'})
entrySchema.index({"workspaceId":1,"kind":1,"created":1},{"name":"entries"})
entrySchema.index({"workspaceId":1,"assignedTo":1},{"name":"assigned"})
entrySchema.index({"authorId":1},{"name":"one_timer","unique":true,"partialFilterExpression":{"kind":"time","status":"Running"}})
entrySchema.index({"workspaceId":1,"accountId":1},{"name":"one_profile","unique":true,"partialFilterExpression":{"accountId":{"$type":"string"}}})
entrySchema.index({"workspaceId":1,"documentNumber":1},{"name":"billing_number","unique":true,"partialFilterExpression":{"documentNumber":{"$type":"string"}}})
const entry = mongoose.model('Entry',entrySchema)

const eventSchema = new Schema({
  _id: {type:String,default:()=>randomUUID(),required:true},
  workspaceId: {type:String,required:true},
  actor: {type:String,required:true},
  entry: {type:String,required:true},
  action: {type:String,required:true},
  created: {type:Date,default:Date.now,required:true},
}, {...options,id:true,collection:'Event'})
eventSchema.index({"workspaceId":1,"created":1},{"name":"audit"})
const event = mongoose.model('Event',eventSchema)

const payslipSchema = new Schema({
  _id: {type:String,default:()=>randomUUID(),required:true},
  workspaceId: {type:String,required:true},
  memberId: {type:String,required:true},
  preparedBy: {type:String,required:true},
  email: {type:String,required:true},
  month: {type:String,required:true},
  base: {type:Number,required:true},
  allowances: {type:Number,required:true},
  bonus: {type:Number,required:true},
  deductions: {type:Number,required:true},
  net: {type:Number,required:true},
  status: {type:String,required:true},
  reference: {type:String,default:null},
  paidAt: {type:Date,default:null},
}, {...options,id:true,collection:'Payslip'})
payslipSchema.index({"workspaceId":1,"memberId":1,"month":1},{"name":"active_pay","unique":true,"partialFilterExpression":{"status":{"$in":["Draft","Approved","Paid"]}}})
payslipSchema.index({"workspaceId":1,"reference":1},{"name":"payment","unique":true,"partialFilterExpression":{"reference":{"$type":"string"}}})
payslipSchema.index({"workspaceId":1,"month":1},{"name":"monthly"})
const payslip = mongoose.model('Payslip',payslipSchema)

const receiptSchema = new Schema({
  _id: {type:String,default:()=>randomUUID(),required:true},
  workspaceId: {type:String,required:true},
  invoiceId: {type:String,required:true},
  reference: {type:String,required:true},
  amount: {type:Number,required:true},
  created: {type:Date,default:Date.now,required:true},
}, {...options,id:true,collection:'Receipt'})
receiptSchema.index({"workspaceId":1,"reference":1},{"name":"receipt","unique":true})
receiptSchema.index({"workspaceId":1,"invoiceId":1},{"name":"invoice"})
const receipt = mongoose.model('Receipt',receiptSchema)

const stockMoveSchema = new Schema({
  _id: {type:String,default:()=>randomUUID(),required:true},
  workspaceId: {type:String,required:true},
  productId: {type:String,required:true},
  actor: {type:String,required:true},
  delta: {type:Number,required:true},
  balance: {type:Number,required:true},
  reason: {type:String,required:true},
  reference: {type:String,required:true},
  created: {type:Date,default:Date.now,required:true},
}, {...options,id:true,collection:'StockMove'})
stockMoveSchema.index({"workspaceId":1,"reference":1},{"name":"movement","unique":true})
stockMoveSchema.index({"workspaceId":1,"productId":1,"created":1},{"name":"stock"})
const stockMove = mongoose.model('StockMove',stockMoveSchema)

const salaryRateSchema = new Schema({
  _id: {type:String,default:()=>randomUUID(),required:true},
  workspaceId: {type:String,required:true},
  memberId: {type:String,required:true},
  effective: {type:String,required:true},
  base: {type:Number,required:true},
  allowances: {type:Number,required:true},
  deductions: {type:Number,required:true},
}, {...options,id:true,collection:'SalaryRate'})
salaryRateSchema.index({"workspaceId":1,"memberId":1,"effective":1},{"name":"rates","unique":true})
const salaryRate = mongoose.model('SalaryRate',salaryRateSchema)

const documentCounterSchema = new Schema({
  _id: {type:String,required:true},
  counter: {type:Number,required:true},
}, {...options,id:true,collection:'DocumentCounter'})
const documentCounter = mongoose.model('DocumentCounter',documentCounterSchema)

export type Member = InstanceType<typeof member>
export const db = {workspace, member, loginRecord, session, entry, event, payslip, receipt, stockMove, salaryRate, documentCounter}
export async function connectDatabase(){
  const {uri, options} = databaseOptions(process.env.DATABASE_URL)
  if ('dbName' in options) console.info('No database name in URI. Using haberryerp.')
  try {
    await mongoose.connect(uri, options)
  } catch (error) {
    throw new StartupError(startupMessage(error, 'MongoDB connection'))
  }
  await Promise.all(Object.entries(db).map(async ([name, model]) => {
    try { await model.init() }
    catch (error) { throw new StartupError(name + ': ' + startupMessage(error, 'Index setup')) }
  }))
}
export function transaction<T>(work:()=>Promise<T>){
  return mongoose.connection.transaction(work,{readConcern:{level:'snapshot'},writeConcern:{w:'majority'}})
}
