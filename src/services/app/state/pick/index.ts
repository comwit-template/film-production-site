'use client'

export * from './types'

import { create } from '@comwit/state'
import { chooseActions } from './actions/choose'
import { pick } from './model'
import type { PickActions, PickState } from './types'

export const usePick = create<PickState, PickActions>(pick, { actions: [chooseActions] })
