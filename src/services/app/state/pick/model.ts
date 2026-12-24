import { model } from '@comwit/state'
import type { PickState } from './types'

export const pick = model<PickState>({ items: [] })
