'use client'

export * from './types'

import { create } from '@comwit/state'
import { chooseActions } from './actions/choose'
import { work } from './model'
import type { WorkActions, WorkState } from './types'

export const useWork = create<WorkState, WorkActions>(work, { actions: [chooseActions] })
