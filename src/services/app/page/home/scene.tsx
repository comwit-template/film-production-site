'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import Link from 'next/link'
import { Button } from '@/lib/components/ui/button'
import { formatLength, formatTimecode, homeWorks, siteCopy } from '@/lib/site'
import { frameButton, useContent } from '@/services/app/_components'
import { useWork } from '@/services/app/state/work'
import styles from './home.module.css'

/**
 * 장면 한 번에 걸리는 시간(초). 작업의 실제 길이를 쓰되 너무 빠르거나 느리지 않게 한다.
 * 휴대폰은 옆으로 갈 거리가 짧아 같은 시간이면 멈춘 것처럼 보인다. 그만큼 짧게 흐른다.
 */
const takeOf = (seconds = 90) => Math.min(150, Math.max(60, seconds))
const PHONE = 0.4

/**
 * 아주 넓은 장면이 옆으로 천천히 흐른다. 카메라가 오른쪽 끝에 닿으면 하얗게 끝나고 처음부터 다시 시작한다.
 * 아래의 시각은 장면이 지나온 시간이고, 누르면 멈춘다.
 */
export function Scene() {
  const { hero, company } = useContent()
  const work = useWork((state) => ({ list: state.list.suspend(homeWorks) }))
  const film = work.list.data.items.find(({ id }) => id === hero.workId)
  const take = takeOf(film?.seconds)
  const [moving, setMoving] = useState(true)
  const track = useRef<HTMLDivElement>(null)
  const time = useRef<HTMLTimeElement>(null)

  useEffect(() => {
    if (!moving) return
    let frame = 0
    const tick = () => {
      frame = requestAnimationFrame(tick)
      const [pan] = track.current?.getAnimations() ?? []
      const took = Number(pan?.effect?.getComputedTiming().progress ?? 0)
      const length = Number(pan?.effect?.getTiming().duration ?? 0)
      const text = formatTimecode((took * length) / 1000)
      if (time.current && time.current.textContent !== text) time.current.textContent = text
    }
    tick()
    return () => cancelAnimationFrame(frame)
  }, [moving])

  const { photo, photoTall, rider } = hero
  const tall = photoTall ?? photo
  const values = {
    '--wide-take': `${take}s`,
    '--tall-take': `${take * PHONE}s`,
    '--wide-ratio': photo.width / photo.height,
    '--tall-ratio': tall.width / tall.height,
    ...(rider && {
      '--wide-base': rider.base / 100,
      '--wide-size': rider.size / 100,
      '--tall-base': rider.baseTall / 100,
      '--tall-size': rider.sizeTall / 100,
    }),
  } as CSSProperties

  return (
    <section className={styles.scene} style={values} data-moving={moving}>
      <div className={styles.frame}>
        <div ref={track} className={styles.track}>
          <picture>
            <source
              media="(max-width: 800px) and (orientation: portrait)"
              srcSet={tall.url}
              width={tall.width}
              height={tall.height}
            />
            <img src={photo.url} alt="" width={photo.width} height={photo.height} fetchPriority="high" />
          </picture>
        </div>
        {rider ? (
          <img
            className={styles.rider}
            src={rider.image.url}
            alt=""
            width={rider.image.width}
            height={rider.image.height}
          />
        ) : null}
      </div>
      <div className={styles.intro}>
        <h1>{hero.line}</h1>
        <Link href="/contact" className={frameButton()}>{siteCopy.label.contact}</Link>
      </div>
      <div className={styles.slate}>
        <Button
          variant="plain"
          size="none"
          aria-label={moving ? '장면 멈추기' : '장면 움직이기'}
          onClick={() => setMoving(!moving)}
        >
          <time ref={time}>{formatTimecode(0)}</time>
        </Button>
        {film ? (
          <Link href={`/works/${film.id}`}>
            {film.title}
            <span>{film.kind} · {formatLength(film.seconds)}</span>
          </Link>
        ) : <span>{company.name}</span>}
      </div>
    </section>
  )
}
