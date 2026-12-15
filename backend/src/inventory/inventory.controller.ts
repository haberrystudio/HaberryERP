import {BadRequestException,ConflictException,Controller,Get,NotFoundException,Param,Post,Req} from '@nestjs/common'
import {Request} from 'express'
import {z} from 'zod'
import {db,owner,parse,title,unique,user} from '../shared/platform'

@Controller('api/inventory')
export class InventoryController {
  @Get(':id/movements')
  async history(@Req() req:Request,@Param('id') productId:string){
    const m=await user(req);owner(m)
    return db.stockMove.findMany({where:{workspaceId:m.workspaceId,productId},orderBy:{created:'desc'},take:100})
  }
  @Post(':id/movements')
  async adjust(@Req() req:Request,@Param('id') productId:string){
    const m=await user(req);owner(m)
    const workspaceId=m.workspaceId
    const data=parse(z.object({delta:z.number().int().min(-999999999).max(999999999).refine(v=>v!==0),
      reason:title,reference:title}).strict(),req.body)
    return unique(db.$transaction(async tx=>{
      const product=await tx.entry.findFirst({where:{id:productId,workspaceId,kind:'product',status:'Active'}})
      if(!product)throw new NotFoundException()
      const attributes=product.attributes as Record<string,string>
      const balance=Number(attributes.quantity||0)+data.delta
      if(balance<0||balance>999999999)throw new BadRequestException('Stock balance out of range')
      const update=await tx.entry.updateMany({where:{id:productId,workspaceId,revision:product.revision},
        data:{attributes:{...attributes,quantity:String(balance)},revision:{increment:1}}})
      if(!update.count)throw new ConflictException('Refresh the product and retry')
      const move=await tx.stockMove.create({data:{...data,workspaceId,actor:m.id,productId,balance}})
      await tx.event.create({data:{workspaceId,actor:m.id,entry:productId,action:'Stock movement '+move.id}})
      return move
    }))
  }
}
