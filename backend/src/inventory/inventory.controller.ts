import {transaction} from '../shared/database'
import {BadRequestException,ConflictException,Controller,Get,NotFoundException,Param,Post,Req} from '@nestjs/common'
import {Request} from 'express'
import {z} from 'zod'
import {db,owner,parse,title,unique,user} from '../shared/platform'

@Controller('api/inventory')
export class InventoryController {
  @Get(':id/movements')
  async history(@Req() req:Request,@Param('id') productId:string){
    const m=await user(req);owner(m)
    return db.stockMove.find({workspaceId:m.workspaceId,productId}).sort({created:-1}).limit(100)
  }
  @Post(':id/movements')
  async adjust(@Req() req:Request,@Param('id') productId:string){
    const m=await user(req);owner(m)
    const workspaceId=m.workspaceId
    const data=parse(z.object({delta:z.number().int().min(-999999999).max(999999999).refine(v=>v!==0),
      reason:title,reference:title}).strict(),req.body)
    return unique(transaction(async ()=>{
      const product=await db.entry.findOne({_id:productId,workspaceId,kind:'product',status:'Active'})
      if(!product)throw new NotFoundException()
      const attributes=product.attributes as Record<string,string>
      const balance=Number(attributes.quantity||0)+data.delta
      if(balance<0||balance>999999999)throw new BadRequestException('Stock balance out of range')
      const update=await db.entry.updateOne({_id:productId,workspaceId,revision:product.revision},{attributes:{...attributes,quantity:String(balance)},$inc:{revision:1}})
      if(!update.matchedCount)throw new ConflictException('Refresh the product and retry')
      const move=await db.stockMove.create({...data,workspaceId,actor:m.id,productId,balance})
      await db.event.create({workspaceId,actor:m.id,entry:productId,action:'Stock movement '+move.id})
      return move
    }))
  }
}
