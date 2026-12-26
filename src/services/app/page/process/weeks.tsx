'use client'

import type { CSSProperties } from 'react'
import { focusStyle } from '@/lib/site'
import { useContent } from '@/services/app/_components'
import styles from './process.module.css'

const inWords = (weeks: number) => (weeks === 0.5 ? '며칠' : `${weeks}주`)

/** 앞 단계가 끝난 자리에서 다음 막대가 시작한다. 막대의 길이는 걸리는 시간이다. */
export function Weeks() {
  const { process } = useContent()
  const { steps } = process
  const total = steps.reduce((sum, { weeks }) => sum + weeks, 0)
  const every = Math.max(1, Math.ceil(total / 12))
  const marks = Array.from({ length: Math.floor(total / every) }, (_, i) => (i + 1) * every)
  return (
    <div className={styles.weeks}>
      <h2 className="type-heading">제작 절차 · {total}주 일정 예시</h2>
      <div className={styles.rail} aria-hidden="true">
        {marks.map((week) => (
          <span key={week} style={{ left: `${(week / total) * 100}%` }}>
            {week}주
          </span>
        ))}
      </div>
      <ol>
        {steps.map(({ title, weeks, body, image, focus }, index) => {
          const start = steps.slice(0, index).reduce((sum, step) => sum + step.weeks, 0)
          return (
            <li
              key={title}
              data-side={(start + weeks) / total > 0.66 ? 'left' : 'right'}
              style={{ '--start': start / total, '--span': weeks / total } as CSSProperties}
            >
              <div className={styles.bar}>
                {image ? (
                  <img
                    src={image.url}
                    alt=""
                    width={image.width}
                    height={image.height}
                    style={focusStyle(focus)}
                    loading="lazy"
                  />
                ) : null}
              </div>
              <div className={styles.step}>
                <h3>
                  {title} <span>{inWords(weeks)}</span>
                </h3>
                <p>{body}</p>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
