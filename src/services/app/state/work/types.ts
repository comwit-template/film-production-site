import type { Query } from '@comwit/state'
import type { WorkQuery, WorkView } from '@/lib/site'
import type { WorkList } from '@/services/app/api/work'

export type WorkState = {
  list: Query<WorkList, WorkQuery>
  detail: Query<WorkView | null, string, WorkView>
  /** 작업 화면에서 고른 종류와 길이. 작업을 보고 돌아와도 그대로다. */
  query: WorkQuery
}
export type WorkActions = {
  setKind(kind: string | null): void
  /** 길이의 처음과 끝(초). to 가 null 이면 가장 긴 작업까지. */
  setRange(from: number, to: number | null): void
  /** 종류와 길이를 모두 푼다. */
  reset(): void
  setPage(page: number): void
}
