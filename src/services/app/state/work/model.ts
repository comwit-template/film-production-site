import { keepPreviousData, model, query, type QuerySeedContext } from '@comwit/state'
import { anyWork, WORKS_PER_PAGE, type WorkQuery, type WorkView } from '@/lib/site'
import type { WorkList } from '@/services/app/api/work'
import { workApi } from '../source'
import type { WorkState } from './types'

export const work = model<WorkState>({
  list: query<WorkList, WorkQuery>({
    initialData: {
      items: [],
      total: 0,
      page: 1,
      limit: WORKS_PER_PAGE,
      totalPages: 0,
      longest: 0,
      kinds: [],
    },
    queryFn: (input) => workApi.findAll(input),
    placeholderData: keepPreviousData,
  }),
  // 목록 항목이 곧 상세라서 목록에서 넘어오면 기다리지 않고 그린다.
  detail: query<WorkView | null, string, WorkView>({
    initialData: null,
    queryFn: (id) => workApi.find(id),
    seed: (id, { state }: QuerySeedContext<WorkState>) =>
      state.list.data.items.find((item) => item.id === id),
  }),
  query: { page: 1, limit: WORKS_PER_PAGE, order: 'length', ...anyWork },
})
