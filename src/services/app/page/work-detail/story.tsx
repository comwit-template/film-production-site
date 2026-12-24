'use client'

import Link from 'next/link'
import { formatLength, siteCopy, type WorkView } from '@/lib/site'
import { frameButton, PickButton } from '@/services/app/_components'
import styles from './work-detail.module.css'

const { work: words } = siteCopy

export function Story({ work }: { work: WorkView }) {
  return (
    <>
      <header className={styles.title}>
        <div>
          <h1>{work.title}</h1>
          <p className="type-heading">{work.summary}</p>
        </div>
        <div className={styles.do}>
          <PickButton work={work} />
          <Link href="/contact" className={frameButton()}>
            {siteCopy.label.contact}
          </Link>
        </div>
      </header>
      <div className={styles.story}>
        <dl>
          <div>
            <dt>종류</dt>
            <dd>{work.kind}</dd>
          </div>
          <div>
            <dt>길이</dt>
            <dd>{formatLength(work.seconds)}</dd>
          </div>
          {work.period ? (
            <div>
              <dt>만든 기간</dt>
              <dd>{work.period}</dd>
            </div>
          ) : null}
        </dl>
        <section>
          <h2 className="type-heading">{words.story}</h2>
          <p className="type-body">{work.story}</p>
          <h2 className="type-heading">{words.making}</h2>
          <p className="type-body">{work.making}</p>
          {work.fictional ? <p className={styles.note}>{words.fictionalNote}</p> : null}
        </section>
      </div>
      <div className={styles.cuts}>
        {work.cuts.slice(1).map((cut) => (
          <figure key={cut.at}>
            <img
              src={cut.image.url}
              alt={`${work.title} ${cut.label}`}
              width={cut.image.width}
              height={cut.image.height}
              loading="lazy"
            />
            <figcaption>
              <span>{formatLength(cut.at)}</span>
              {cut.label}
            </figcaption>
          </figure>
        ))}
      </div>
    </>
  )
}
