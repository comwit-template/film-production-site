'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { siteCopy } from '@/lib/site'
import { Brand, usePicks } from '@/services/app/_components'
import styles from '@/services/app/_components/site.module.css'

const { nav, label } = siteCopy
const links = [
  ['/works', 'works'],
  ['/process', 'process'],
  ['/about', 'about'],
  ['/contact', 'contact'],
] as const

/** 넓은 화면에서는 위 오른쪽, 휴대폰에서는 아래에 메뉴가 있다. 홈에서는 첫 장면 위에 얹힌다. */
export function Header() {
  const pathname = usePathname()
  const home = pathname === '/'
  const [over, setOver] = useState(true)
  const pick = usePicks()
  const { actions } = pick
  useEffect(() => actions.restore(), [actions])
  useEffect(() => {
    if (!home) return
    const follow = () => setOver(scrollY < innerHeight - 120)
    follow()
    window.addEventListener('scroll', follow, { passive: true })
    return () => window.removeEventListener('scroll', follow)
  }, [home])
  return (
    <header className={styles.header} data-over={home ? over : undefined}>
      <Brand />
      <nav className={styles.nav} aria-label="주요 메뉴">
        {links.map(([href, name]) => (
          <Link
            key={href}
            href={href}
            aria-label={label[name]}
            aria-current={pathname.startsWith(href) ? 'page' : undefined}
          >
            <span className={styles.long}>{label[name]}</span>
            <span className={styles.short}>{nav[name]}</span>
            {name === 'contact' && pick.items.length ? (
              <span className={styles.count}>{pick.items.length}</span>
            ) : null}
          </Link>
        ))}
      </nav>
    </header>
  )
}
