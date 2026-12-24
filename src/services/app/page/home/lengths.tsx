'use client'

import Link from 'next/link'
import { homeWorks } from '@/lib/site'
import { frameButton, useContent, WorkBar } from '@/services/app/_components'
import { useWork } from '@/services/app/state/work'
import styles from './home.module.css'

/** 앞에 둔 작업들을 짧은 것부터 실제 길이의 막대로 쌓는다. */
export function Lengths() {
  const { hero } = useContent()
  const work = useWork((state) => ({ list: state.list.suspend(homeWorks) }))
  const { items } = work.list.data
  const works = items.toSorted((a, b) => a.seconds - b.seconds)
  const longest = works.at(-1)?.seconds ?? 0
  return (
    <section className={styles.lengths}>
      <h2 className="type-title">{hero.line}</h2>
      {works.length ? (
        <>
          <ul className={styles.bars}>
            {works.map((item) => (
              <li key={item.id}>
                <WorkBar work={item} longest={longest} />
              </li>
            ))}
          </ul>
          <Link href="/works" className={frameButton({ tone: 'line' })}>
            길이로 고르기
          </Link>
        </>
      ) : null}
    </section>
  )
}
