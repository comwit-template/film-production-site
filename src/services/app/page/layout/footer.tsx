'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { siteCopy } from '@/lib/site'
import { sampleSite } from '@/lib/site-mode'
import { Brand, frameButton, useContent } from '@/services/app/_components'
import styles from '@/services/app/_components/site.module.css'

export function Footer() {
  const pathname = usePathname()
  const { company, contact } = useContent()
  return (
    <footer className={styles.footer}>
      {pathname === '/contact' ? null : (
        <div className={styles.ask}>
          <div>
            <h2 className="type-title">{contact.title}</h2>
            <p className="type-body">{contact.body}</p>
          </div>
          <Link href="/contact" className={frameButton({ tone: 'white' })}>
            {contact.title === siteCopy.label.contact ? '문의서 작성' : siteCopy.label.contact}
          </Link>
        </div>
      )}
      <div className={styles.info}>
        <Brand />
        {!sampleSite ? (
          <address>
            <span>대표 {company.owner}</span>
            <span>사업자등록번호 {company.businessNumber}</span>
            <span>{company.address}</span>
            <a href={`tel:${company.phone}`}>{company.phone}</a>
            {company.email ? <a href={`mailto:${company.email}`}>{company.email}</a> : null}
            {company.hours ? <span>{company.hours}</span> : null}
          </address>
        ) : null}
      </div>
    </footer>
  )
}
