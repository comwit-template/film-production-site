import type { Focus, WorkView } from '@/lib/site'

/** 담아 둔 작업. 문의에 이어 붙여 보여 줄 만큼만 남긴다. */
export type Picked = Pick<WorkView, 'id' | 'title' | 'kind' | 'seconds'> & {
  /** 첫 장면 사진의 작은 파일. */
  image: string
  focus: Focus
}

export type PickState = { items: Picked[] }
export type PickActions = {
  /** 이 브라우저에 남겨 둔 것을 다시 꺼낸다. */
  restore(): void
  /** 담거나 뺀다. 담을 수 있는 수를 넘으면 알려 준다. */
  toggle(work: WorkView): void
  remove(id: string): void
  /** 문의를 보낸 뒤에 비운다. */
  clear(): void
}
