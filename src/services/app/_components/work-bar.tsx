'use client'

import { useState, type CSSProperties, type PointerEvent } from 'react'
import Link from 'next/link'
import { focusStyle, formatLength, siteCopy, type WorkView } from '@/lib/site'
import { PickButton } from './pick-button'
import styles from './work-bar.module.css'

/**
 * 실제 길이만큼 긴 막대. 가장 긴 작업(longest)이 화면 폭을 다 쓰고 나머지는 그 비율대로 짧다.
 * 막대는 장면이 나오는 시각대로 나뉘고, 마우스로 훑으면 그 시각의 장면이 크게 뜬다.
 */
export function WorkBar({
  work,
  longest,
  first = false,
}: {
  work: WorkView
  longest: number
  /** 첫 화면에 바로 보이는 막대. */
  first?: boolean
}) {
  const { cuts, seconds } = work
  const [at, setAt] = useState<number | null>(null)
  const share = seconds / Math.max(longest, seconds, 1)
  const now = at === null ? -1 : cuts.findLastIndex((cut) => cut.at <= at * seconds)

  function scrub(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    setAt(Math.min(0.999, Math.max(0, (event.clientX - box.left) / box.width)))
  }

  return (
    <article className={styles.row}>
      <div className={styles.head}>
        <h3>
          <Link href={`/works/${work.id}`}>{work.title}</Link>
        </h3>
        <PickButton work={work} className={styles.pick} />
        <p>
          <b>{formatLength(seconds)}</b>
          {work.kind}
          {work.fictional ? <small>{siteCopy.work.fictional}</small> : null}
        </p>
      </div>
      <div>
      <div
        className={styles.bar}
        style={{ '--share': share, '--at': at ?? 0 } as CSSProperties}
        data-scrub={at !== null}
        onPointerMove={scrub}
        onPointerLeave={() => setAt(null)}
      >
        <Link href={`/works/${work.id}`} tabIndex={-1} aria-hidden="true" className={styles.film}>
          {cuts.map((cut, index) => (
            <span
              key={cut.at}
              data-on={index === now}
              style={{ flexGrow: (cuts[index + 1]?.at ?? seconds) - cut.at }}
            >
              <img
                src={cut.image.url}
                srcSet={
                  cut.image.thumb
                    ? `${cut.image.thumb} 720w, ${cut.image.url} ${cut.image.width}w`
                    : undefined
                }
                sizes={`${Math.ceil((((cuts[index + 1]?.at ?? seconds) - cut.at) / longest) * 80)}vw`}
                alt=""
                width={cut.image.width}
                height={cut.image.height}
                style={focusStyle(cut.focus)}
                loading={first ? 'eager' : 'lazy'}
              />
            </span>
          ))}
        </Link>
        {at !== null && now >= 0 ? (
          <div className={styles.peek} aria-hidden="true">
            <img
              src={cuts[now].image.thumb ?? cuts[now].image.url}
              alt=""
              width={cuts[now].image.width}
              height={cuts[now].image.height}
            />
            <span>
              {formatLength(at * seconds)}
              <b>{cuts[now].label}</b>
            </span>
          </div>
        ) : null}
      </div>
      </div>
    </article>
  )
}
