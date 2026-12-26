import { action } from '@comwit/state'
import { z } from 'zod'
import { toast } from '@/lib/components/ui/toast'
import { focus, PICK_LIMIT, workId, type WorkView } from '@/lib/site'
import { pick } from '../model'
import type { PickActions, Picked } from '../types'

const KEY = 'site:picks'
const saved = z
  .array(
    z.object({
      id: workId,
      title: z.string().max(24),
      kind: z.string().max(12),
      seconds: z.number().int().positive(),
      image: z.string().max(500),
      focus,
    }),
  )
  .max(PICK_LIMIT)

export const chooseActions = action<PickActions>(({ state }) => {
  class ChooseActions {
    private model = state(pick)

    private keep(items: Picked[]) {
      this.model.items = items
      try {
        localStorage.setItem(KEY, JSON.stringify(items))
      } catch {
        // 저장을 막은 브라우저나 미리보기 창에서도 이 화면을 보는 동안에는 담긴다.
      }
    }

    restore() {
      try {
        const found = saved.safeParse(JSON.parse(localStorage.getItem(KEY) ?? '[]'))
        if (found.success && found.data.length) this.model.items = found.data
      } catch {
        // 읽을 수 없으면 빈 채로 시작한다.
      }
    }

    toggle({ id, title, kind, seconds, cuts: [first] }: WorkView) {
      const { items } = this.model
      if (items.some((item) => item.id === id)) return this.remove(id)
      if (items.length >= PICK_LIMIT) {
        toast.error(`작품은 ${PICK_LIMIT}편까지 담을 수 있습니다.`)
        return
      }
      const image = first.image.thumb ?? first.image.url
      this.keep([...items, { id, title, kind, seconds, image, focus: first.focus }])
    }

    remove(id: string) {
      this.keep(this.model.items.filter((item) => item.id !== id))
    }

    clear() {
      this.keep([])
    }
  }
  return new ChooseActions()
})
