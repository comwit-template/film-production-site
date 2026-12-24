'use client'

import { AnimatePresence, motion } from 'motion/react'
import { Button } from '@/lib/components/ui/button'
import { Pager } from '@/lib/components/ui/pager'
import { formatLength, siteCopy } from '@/lib/site'
import { frameButton, WorkBar } from '@/services/app/_components'
import { useWork } from '@/services/app/state/work'
import { LengthRange } from './length-range'
import { PickTray } from './pick-tray'
import styles from './works.module.css'

const ease = [0.2, 0.7, 0.2, 1] as const

/** 작업을 실제 길이의 막대로 놓고, 종류와 길이로 추린다. */
export default function WorksPage() {
  const work = useWork((state) => ({
    list: state.list.suspend(state.query),
    query: state.query,
    actions: state.actions,
  }))
  const { items, total, longest, kinds, page, totalPages } = work.list.data
  const { kind, from, to } = work.query
  const chosen = kind !== null || from > 0 || to !== null
  return (
    <div className={styles.page}>
      <header className={styles.top}>
        <h1 className="sr-only">{siteCopy.label.works}</h1>
        <div className={styles.kinds} role="group" aria-label="영상 종류">
          {[null, ...kinds].map((name) => (
            <Button
              key={name ?? ''}
              variant="plain"
              size="none"
              aria-pressed={kind === name}
              onClick={() => work.actions.setKind(name)}
            >
              {name ?? siteCopy.work.all}
            </Button>
          ))}
        </div>
        <p className={styles.count} aria-live="polite">
          {total}편
          {from > 0 || to !== null ? (
            <span>
              {formatLength(from)} – {formatLength(to ?? longest)}
            </span>
          ) : null}
          {chosen ? (
            <Button variant="plain" size="none" onClick={work.actions.reset}>
              모두 보기
            </Button>
          ) : null}
        </p>
      </header>
      {longest ? (
        <LengthRange longest={longest} from={from} to={to} onChange={work.actions.setRange} />
      ) : null}
      {items.length ? (
        <ul className={styles.bars} aria-busy={work.list.isFetching}>
          <AnimatePresence initial={false}>
            {items.map((item, index) => (
              <motion.li
                key={item.id}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.45, ease }}
              >
                <WorkBar work={item} longest={longest} first={index < 5} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      ) : (
        <div className={styles.empty}>
          <p className="type-heading">{chosen ? '여기에 맞는 작업은 아직 없어요.' : '곧 작업을 올릴게요.'}</p>
          {chosen ? (
            <Button
              variant="plain"
              size="none"
              className={frameButton({ tone: 'line' })}
              onClick={work.actions.reset}
            >
              모두 보기
            </Button>
          ) : null}
        </div>
      )}
      <Pager className="mt-16" page={page} totalPages={totalPages} onChange={work.actions.setPage} />
      <PickTray />
    </div>
  )
}
