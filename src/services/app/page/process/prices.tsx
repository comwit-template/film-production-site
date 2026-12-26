'use client'

import Link from 'next/link'
import { siteCopy } from '@/lib/site'
import { frameButton, useContent } from '@/services/app/_components'
import styles from './process.module.css'

export function Prices() {
  const { process } = useContent()
  return (
    <section className={styles.prices}>
      <h2 className="type-heading">제작비와 예상 기간</h2>
      <div>
        <dl>
          {process.prices.map(({ title, price, period }) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{price}</dd>
              <dd>{period}</dd>
            </div>
          ))}
        </dl>
        <Link href="/contact" className={frameButton({ tone: 'line' })}>
          {siteCopy.label.contact}
        </Link>
      </div>
    </section>
  )
}
