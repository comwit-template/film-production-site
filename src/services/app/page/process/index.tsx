'use client'

import { useContent } from '@/services/app/_components'
import { Prices } from './prices'
import styles from './process.module.css'
import { Weeks } from './weeks'

export default function ProcessPage() {
  const { process } = useContent()
  return (
    <div className={styles.page}>
      <header className={styles.top}>
        <h1 className="type-title">{process.title}</h1>
        <p className="type-body">{process.body}</p>
      </header>
      {process.prices.length ? <Prices /> : null}
      <Weeks />
    </div>
  )
}
