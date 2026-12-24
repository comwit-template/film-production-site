'use client'

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { formatLength } from '@/lib/site'
import styles from './works.module.css'

/** 눈금 사이가 너무 좁거나 넓지 않게 고르는 간격(초). */
const STEPS = [15, 30, 60, 120, 300, 600, 900]
const tickOf = (longest: number) => STEPS.find((step) => longest / step <= 7) ?? 900

/**
 * 막대와 같은 자로 만든 눈금. 두 손잡이를 끌어 볼 길이의 처음과 끝을 정한다.
 * 막대가 끝나는 자리가 두 손잡이 사이에 있는 작업만 남는다.
 */
export function LengthRange({
  longest,
  from,
  to,
  onChange,
}: {
  longest: number
  from: number
  to: number | null
  onChange(from: number, to: number | null): void
}) {
  const rail = useRef<HTMLDivElement>(null)
  const [held, setHeld] = useState<'from' | 'to' | null>(null)
  const tick = tickOf(longest)
  const step = Math.min(15, tick) === 15 && longest <= 240 ? 5 : tick / 4
  const end = to ?? longest
  const ticks = Array.from({ length: Math.floor(longest / tick) + 1 }, (_, i) => i * tick)
  /** 두 손잡이가 가까우면 시각을 바깥쪽에 적어 겹치지 않게 한다. */
  const close = (end - from) / longest < 0.24
  const place = (seconds: number) => `${(seconds / longest) * 100}%`

  function set(which: 'from' | 'to', seconds: number) {
    const value = Math.min(longest, Math.max(0, Math.round(seconds / step) * step))
    const next = which === 'from' ? Math.min(value, end - step) : Math.max(value, from + step)
    const [first, last] = which === 'from' ? [Math.max(0, next), to] : [from, next >= longest ? null : next]
    if (first !== from || last !== to) onChange(first, last)
  }
  const secondsAt = (event: PointerEvent) => {
    const box = rail.current!.getBoundingClientRect()
    return ((event.clientX - box.left) / box.width) * longest
  }
  /** 눈금 아무 데나 누르면 가까운 손잡이가 따라온다. */
  function press(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return
    const at = secondsAt(event)
    const which = Math.abs(at - from) < Math.abs(at - end) ? 'from' : 'to'
    event.currentTarget.setPointerCapture(event.pointerId)
    setHeld(which)
    set(which, at)
  }
  const drag = (event: PointerEvent) => held && set(held, secondsAt(event))
  const drop = () => setHeld(null)
  function key(which: 'from' | 'to', event: KeyboardEvent) {
    const now = which === 'from' ? from : end
    const next = {
      ArrowLeft: now - step,
      ArrowDown: now - step,
      ArrowRight: now + step,
      ArrowUp: now + step,
      PageDown: now - tick,
      PageUp: now + tick,
      Home: 0,
      End: longest,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    set(which, next)
  }

  return (
    <div
      className={styles.range}
      style={{ '--from': place(from), '--to': place(end) } as CSSProperties}
      data-held={held !== null}
      onPointerDown={press}
      onPointerMove={drag}
      onPointerUp={drop}
      onPointerCancel={drop}
    >
      <div ref={rail} className={styles.rail}>
        {ticks.map((seconds) => (
          <span key={seconds} className={styles.tick} style={{ left: place(seconds) }}>
            {seconds > 0 && seconds < longest ? formatLength(seconds) : null}
          </span>
        ))}
        {(['from', 'to'] as const).map((which) => (
          <span
            key={which}
            role="slider"
            tabIndex={0}
            aria-label={which === 'from' ? '이보다 긴 작업' : '이보다 짧은 작업'}
            aria-valuemin={0}
            aria-valuemax={longest}
            aria-valuenow={which === 'from' ? from : end}
            aria-valuetext={formatLength(which === 'from' ? from : end)}
            className={styles.handle}
            data-which={which}
            data-held={held === which}
            data-outside={close && (which === 'from' ? from > 0 : end < longest)}
            onKeyDown={(event) => key(which, event)}
          >
            <b>{formatLength(which === 'from' ? from : end)}</b>
          </span>
        ))}
      </div>
    </div>
  )
}
