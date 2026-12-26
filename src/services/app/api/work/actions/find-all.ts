'use server'

import { workQuery, type WorkQuery } from '@/lib/site'
import { ActionError, createAction } from '@/lib/utils'
import { workRepository } from '@/server/repository'
import { presentWork } from '@/server/site'
import type { WorkList } from '../types'

async function _findAll(input: WorkQuery): Promise<WorkList> {
  const parsed = workQuery.safeParse(input)
  if (!parsed.success) throw new ActionError('작품을 찾을 수 없습니다.')
  const found = await workRepository.findPublished(parsed.data)
  return { ...found, items: found.items.map(presentWork) }
}

export const findAll = createAction(_findAll)
