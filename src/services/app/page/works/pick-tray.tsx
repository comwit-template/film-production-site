'use client'

import Link from 'next/link'
import { AnimatePresence, motion } from 'motion/react'
import { focusStyle, formatLength, siteCopy } from '@/lib/site'
import { usePicks } from '@/services/app/_components'
import styles from './works.module.css'

/** 담은 작업을 실제 길이대로 이어 붙여 아래에 보여 준다. */
export function PickTray() {
  const { items } = usePicks()
  const total = items.reduce((sum, { seconds }) => sum + seconds, 0)
  return (
    <AnimatePresence>
      {items.length ? (
        <motion.aside
          className={styles.tray}
          aria-label={siteCopy.form.works.label}
          initial={{ y: '110%' }}
          animate={{ y: 0 }}
          exit={{ y: '110%' }}
          transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}
        >
          <div className={styles.reel}>
            {items.map(({ id, image, seconds, focus }) => (
              <img key={id} src={image} alt="" style={{ flexGrow: seconds, ...focusStyle(focus) }} />
            ))}
          </div>
          <p>
            {siteCopy.form.works.label} {items.length}편 <span>{formatLength(total)}</span>
          </p>
          <Link href="/contact">{siteCopy.label.contact}</Link>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  )
}
