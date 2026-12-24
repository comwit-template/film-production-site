'use client'

import Link from 'next/link'
import { siteCopy } from '@/lib/site'
import { Cover, frameButton, useContent } from '@/services/app/_components'
import styles from './home.module.css'

export function OnSet() {
  const { about, process } = useContent()
  return (
    <section className={styles.set}>
      <Cover image={about.photo} tall={about.photoTall} alt="촬영 현장" />
      <div>
        <h2 className="type-title">{process.title}</h2>
        <Link href="/process" className={frameButton({ tone: 'line' })}>
          {siteCopy.label.process}
        </Link>
      </div>
    </section>
  )
}
