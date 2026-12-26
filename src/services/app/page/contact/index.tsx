'use client'

import { sampleSite } from '@/lib/site-mode'
import { useContent } from '@/services/app/_components'
import { useInquiry } from '@/services/app/state/inquiry'
import { ContactForm } from './contact-form'
import { ContactSent } from './contact-sent'
import styles from './contact.module.css'

export default function ContactPage() {
  const { company, contact } = useContent()
  const inquiry = useInquiry((state) => ({ sent: state.sent, actions: state.actions }))
  return (
    <div className={styles.page}>
      <header>
        <h1 className="type-title">{contact.title}</h1>
        {!inquiry.sent ? <p className="type-body">{contact.body}</p> : null}
        {sampleSite ? (
          inquiry.sent ? null : (
            <p className="type-body font-semibold">문의 작성 체험입니다. 제작팀에 전송하지 않습니다. 실제 개인정보는 입력하지 마세요.</p>
          )
        ) : (
          <address>
            {company.email ? <a href={`mailto:${company.email}`}>{company.email}</a> : null}
            <a href={`tel:${company.phone}`}>{company.phone}</a>
          </address>
        )}
      </header>
      {inquiry.sent ? (
        <ContactSent sent={inquiry.sent} onReset={inquiry.actions.reset} />
      ) : (
        <ContactForm />
      )}
    </div>
  )
}
