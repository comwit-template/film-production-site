'use client'

import { useSyncExternalStore } from 'react'
import { usePick } from '@/services/app/state/pick'

const never = () => () => {}

/**
 * 담아 둔 작업. 서버는 이 브라우저에 무엇이 담겼는지 모른다.
 * 늦게 이어지는 화면이 서버가 그린 모습과 어긋나지 않게, 화면이 이어진 뒤에만 보여 준다.
 */
export function usePicks() {
  const ready = useSyncExternalStore(never, () => true, () => false)
  const pick = usePick((state) => ({ items: state.items, actions: state.actions }))
  return { items: ready ? pick.items : [], actions: pick.actions }
}
