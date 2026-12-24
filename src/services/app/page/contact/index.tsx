'use client'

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
        <p className="type-body">{contact.body}</p>
        <address>
          {company.email ? <a href={`mailto:${company.email}`}>{company.email}</a> : null}
          <a href={`tel:${company.phone}`}>{company.phone}</a>
        </address>
      </header>
      {inquiry.sent ? (
        <ContactSent sent={inquiry.sent} onReset={inquiry.actions.reset} />
      ) : (
        <ContactForm />
      )}
    </div>
  )
}
