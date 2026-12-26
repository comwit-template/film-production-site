'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { homeWorks, siteCopy } from '@/lib/site'
import { keepPreviousKey } from '@/lib/state'
import { Credits, frameButton, WorkBar } from '@/services/app/_components'
import { useWork } from '@/services/app/state/work'
import { Stage } from './stage'
import { Story } from './story'
import styles from './work-detail.module.css'

export default function WorkDetail() {
  const { id } = useParams<{ id?: string }>()
  const work = useWork((state) => ({
    detail: state.detail.suspend(id ?? keepPreviousKey),
    list: state.list.load(homeWorks),
  }))
  const item = work.detail.data
  if (!item) return id == null && !work.detail.isSuccess ? null : <WorkNotFound />
  const { items, longest } = work.list.data
  const at = items.findIndex((other) => other.id === item.id)
  const next = items.length > 1 ? items[(at + 1) % items.length] : undefined
  return (
    <article key={item.id}>
      <Stage work={item} />
      <Story work={item} />
      <Credits title="제작진" people={item.credits} />
      {next ? (
        <section className={styles.next}>
          <h2 className="type-heading">다음 작품</h2>
          <WorkBar work={next} longest={longest} />
        </section>
      ) : null}
    </article>
  )
}

function WorkNotFound() {
  return (
    <div className={styles.missing}>
      <h1 className="type-title">작품을 찾을 수 없습니다.</h1>
      <Link href="/works" className={frameButton({ tone: 'line' })}>
        {siteCopy.label.works} 보기
      </Link>
    </div>
  )
}

export function WorkDetailSkeleton() {
  return <div className={styles.missing} aria-hidden="true" />
}
