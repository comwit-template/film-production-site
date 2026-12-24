'use client'

import { siteCopy } from '@/lib/site'
import { Cover, Credits, useContent } from '@/services/app/_components'
import styles from './about.module.css'

export default function AboutPage() {
  const { about } = useContent()
  return (
    <>
      <div className={styles.photo}>
        <Cover image={about.photo} tall={about.photoTall} alt="촬영 현장" first />
      </div>
      <header className={styles.top}>
        <h1 className="type-title">{about.title}</h1>
        <p className="type-body">{about.body}</p>
      </header>
      <section className={styles.kinds} aria-label={siteCopy.form.kinds.name}>
        <dl>
          {about.kinds.map(({ title, body }) => (
            <div key={title}>
              <dt className="type-title">{title}</dt>
              <dd className="type-body">{body}</dd>
            </div>
          ))}
        </dl>
      </section>
      <Credits title="함께하는 사람" people={about.people} />
    </>
  )
}
