'use client'

import Link from 'next/link'
import { XIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { focusStyle, formatLength, siteCopy } from '@/lib/site'
import { usePicks } from '@/services/app/_components'
import styles from './contact.module.css'

const { works } = siteCopy.form

/** 담은 작업을 실제 길이대로 한 줄로 이어 붙인다. */
export function PickedReel() {
  const { items, actions } = usePicks()
  const total = items.reduce((sum, { seconds }) => sum + seconds, 0)
  return (
    <section className={styles.picked}>
      <h2>
        {works.label}
        {items.length ? <span>{formatLength(total)}</span> : null}
      </h2>
      {items.length ? (
        <>
          <div className={styles.reel} aria-hidden="true">
            {items.map(({ id, image, seconds, focus }) => (
              <img key={id} src={image} alt="" style={{ flexGrow: seconds, ...focusStyle(focus) }} />
            ))}
          </div>
          <ul>
            {items.map(({ id, title, kind, seconds }) => (
              <li key={id}>
                <strong>{title}</strong>
                <span>{kind}</span>
                <span className={styles.length}>{formatLength(seconds)}</span>
                <Button
                  variant="plain"
                  size="none"
                  aria-label={`${title} 빼기`}
                  onClick={() => actions.remove(id)}
                >
                  <XIcon />
                </Button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p>
          {works.hint} <Link href="/works">{siteCopy.label.works} 고르러 가기</Link>
        </p>
      )}
    </section>
  )
}
