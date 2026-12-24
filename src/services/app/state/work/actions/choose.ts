import { action } from '@comwit/state'
import { anyWork } from '@/lib/site'
import { work } from '../model'
import type { WorkActions } from '../types'

export const chooseActions = action<WorkActions>(({ state }) => {
  class ChooseActions {
    private model = state(work)

    setKind(kind: string | null) {
      this.model.query = { ...this.model.query, kind, page: 1 }
    }
    setRange(from: number, to: number | null) {
      this.model.query = { ...this.model.query, from, to, page: 1 }
    }
    reset() {
      this.model.query = { ...this.model.query, ...anyWork, page: 1 }
    }
    setPage(page: number) {
      this.model.query = { ...this.model.query, page }
    }
  }
  return new ChooseActions()
})
