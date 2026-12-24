import type { WorkQuery, WorkView } from '@/lib/site'
import type { Pageable } from '@/server/repository/types'

export interface WorkAPI {
  /** 공개한 작업을 종류와 길이로 추려서. */
  findAll: (query: WorkQuery) => Promise<WorkList>
  /** 없거나 숨긴 작업이면 null. */
  find: (id: string) => Promise<WorkView | null>
}

/** longest 와 kinds 는 추리기 전의 전체에서 센다. 막대의 눈금이 추릴 때마다 바뀌지 않게 한다. */
export type WorkList = Pageable<WorkView> & { longest: number; kinds: string[] }
