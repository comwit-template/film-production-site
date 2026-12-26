'use client'

import { Button } from '@/lib/components/ui/button'
import { siteCopy, type WorkView } from '@/lib/site'
import { cn } from '@/lib/utils'
import styles from './site.module.css'
import { usePicks } from './use-picks'

/** 마음에 든 작업을 문의에 담는다. 담으면 붉은 점이 켜진다. */
export function PickButton({ work, className }: { work: WorkView; className?: string }) {
  const pick = usePicks()
  const on = pick.items.some(({ id }) => id === work.id)
  return (
    <Button
      variant="plain"
      size="none"
      aria-pressed={on}
      aria-label={`${work.title} ${on ? '문의에서 빼기' : '문의에 담기'}`}
      className={cn(styles.pick, className)}
      onClick={() => pick.actions.toggle(work)}
    >
      <span className={styles.dot} data-on={on} />
      {on ? siteCopy.work.picked : siteCopy.work.pick}
    </Button>
  )
}
