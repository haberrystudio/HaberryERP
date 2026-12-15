import {BadRequestException} from '@nestjs/common'
import {z} from 'zod'
const paise=z.number().int().min(0).max(2147483647)
export const items=z.array(z.object({
  description:z.string().trim().min(1).max(250),
  quantity:z.number().int().positive().max(100000),
  unit:paise,discount:paise.default(0),taxBps:z.number().int().min(0).max(10000).default(0)
}).strict()).min(1).max(100)

export function total(lines:z.output<typeof items>){
  let sum=0
  for(const line of lines){
    const subtotal=line.quantity*line.unit-line.discount
    if(subtotal<0||subtotal>2147483647)throw new BadRequestException('Invalid discounted amount')
    sum+=subtotal+Math.round(subtotal*line.taxBps/10000)
  }
  if(sum<1||sum>2147483647)throw new BadRequestException('Document total outside supported range')
  return sum
}
