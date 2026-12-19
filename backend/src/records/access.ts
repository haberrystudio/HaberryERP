import { manages } from '../shared/permissions'
import { ForbiddenException, NotFoundException } from '@nestjs/common'
import {Member} from '../shared/database'

import { flows, read, personal } from '../catalog'
export function scope(m:Member,kind:string) {
  if(!Object.hasOwn(flows,kind)) throw new NotFoundException();
  if(!read.includes(kind)&&!manages(m.role,kind)) throw new ForbiddenException();
  return {workspaceId:m.workspaceId,kind,...(!manages(m.role,kind) && personal.includes(kind)?{authorId:m.id}:{})};
}

