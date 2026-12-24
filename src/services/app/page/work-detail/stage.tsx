'use client'

import { useState, type CSSProperties, type PointerEvent } from 'react'
import { PlayIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { focusStyle, formatLength, parseVideo, type WorkView } from '@/lib/site'
import styles from './work-detail.module.css'

/**
 * 장면 하나를 크게 걸고 그 아래에 영상 길이만큼의 띠를 둔다. 띠를 훑으면 그 시각의 장면으로 바뀐다.
 * 영상 주소가 있으면 띠를 누른 자리부터 그 자리에서 튼다.
 */
export function Stage({ work }: { work: WorkView }) {
  const { cuts, seconds } = work
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState<number | null>(null)
  const now = Math.max(0, cuts.findLastIndex((cut) => cut.at <= at))
  const video = playing === null ? null : parseVideo(work.video, playing)

  function scrub(event: PointerEvent<HTMLElement>) {
    if (playing !== null) return
    const box = event.currentTarget.getBoundingClientRect()
    const part = Math.min(0.999, Math.max(0, (event.clientX - box.left) / box.width))
    setAt(part * seconds)
  }
  function choose(start: number) {
    setAt(start)
    if (work.video) setPlaying(start)
  }

  return (
    <div className={styles.stage}>
      <div className={styles.screen}>
        {video?.kind === 'frame' ? (
          <iframe
            key={video.src}
            src={video.src}
            title={work.title}
            allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
            allowFullScreen
          />
        ) : video ? (
          <video key={video.src} src={video.src} controls autoPlay playsInline poster={cuts[now].image.url} />
        ) : (
          cuts.map((cut, index) => (
            <img
              key={cut.at}
              src={cut.image.url}
              alt={index === now ? `${work.title} ${cut.label}` : ''}
              width={cut.image.width}
              height={cut.image.height}
              data-on={index === now}
              style={focusStyle(cut.focus)}
              fetchPriority={index === 0 ? 'high' : undefined}
            />
          ))
        )}
        {work.video && !video ? (
          <Button variant="plain" size="none" className={styles.play} onClick={() => choose(0)}>
            <PlayIcon />
            영상 보기
          </Button>
        ) : null}
      </div>
      <div
        className={styles.strip}
        style={{ '--at': at / seconds } as CSSProperties}
        onPointerDown={scrub}
        onPointerMove={(event) => (event.pointerType === 'mouse' || event.buttons) && scrub(event)}
      >
        {cuts.map((cut, index) => (
          <Button
            key={cut.at}
            variant="plain"
            size="none"
            aria-label={`${formatLength(cut.at)} ${cut.label}`}
            aria-pressed={index === now}
            style={{ flexGrow: (cuts[index + 1]?.at ?? seconds) - cut.at }}
            onFocus={(event) => event.currentTarget.matches(':focus-visible') && setAt(cut.at)}
            onClick={() => work.video && choose(cut.at)}
          >
            <img
              src={cut.image.thumb ?? cut.image.url}
              alt=""
              draggable="false"
              style={focusStyle(cut.focus)}
            />
          </Button>
        ))}
      </div>
      <p className={styles.clock}>
        <span>{formatLength(at)}</span>
        <b>{cuts[now].label}</b>
        <span>{formatLength(seconds)}</span>
      </p>
    </div>
  )
}
