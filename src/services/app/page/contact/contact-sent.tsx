'use client'

import { useEffect, useRef } from 'react'
import { Button } from '@/lib/components/ui/button'
import { formatLength, siteCopy } from '@/lib/site'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { frameButton, usePicks } from '@/services/app/_components'
import type { SentInquiry } from '@/services/app/state/inquiry'

const { form } = siteCopy

export function ContactSent({ sent, onReset }: { sent: SentInquiry; onReset(): void }) {
  const title = useRef<HTMLHeadingElement>(null)
  const { actions } = usePicks()
  // 보낸 작업은 접수 내용에 남아 있으니 담아 둔 것은 비운다.
  useEffect(() => actions.clear(), [actions])
  useEffect(() => {
    title.current?.focus({ preventScroll: true })
    title.current?.scrollIntoView({ block: 'center' })
  }, [])
  const rows = [
    ...(sent.works.length
      ? [
          [
            form.works.label,
            sent.works.map(({ title, seconds }) => `${title} ${formatLength(seconds)}`).join('\n'),
          ],
        ]
      : []),
    [form.kinds.name, sent.kinds.join(', ')],
    [form.length.name, sent.length],
    [form.budget.name, sent.budget],
    [form.timing.name, sent.timing],
    [form.company.label, sent.company],
    [form.name.label, sent.name],
    [form.phone.label, sent.phone],
    ...(sent.email ? [['이메일', sent.email]] : []),
    ...(sent.note ? [['하고 싶은 이야기', sent.note]] : []),
    ...(sent.photoCount ? [[form.photos.name, `${sent.photoCount}장`]] : []),
  ]
  return (
    <div>
      <h2 ref={title} tabIndex={-1} className="type-title text-[clamp(30px,3.2vw,60px)]! outline-none">
        {sampleSite ? '이렇게 접수돼요.' : '문의를 보냈어요.'}
      </h2>
      <p className="type-body mt-[0.8em]">
        {sampleSite
          ? '견본 사이트라 실제로 접수되지 않았어요. 적은 내용은 이 브라우저에만 남아 있어요.'
          : '읽어 보고 적어 주신 연락처로 답할게요.'}
      </p>
      {sent.failedPhotos ? (
        <p role="alert" className="mt-3 text-[17px] font-bold text-destructive-strong">
          사진 {sent.failedPhotos}장은 올리지 못했어요. 연락드릴 때 알려 주세요.
        </p>
      ) : null}
      <dl className="mt-10 border-t border-ink text-[17px]">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-6 border-b border-hair py-3.5">
            <dt className="shrink-0 text-mute">{label}</dt>
            <dd className="text-right font-semibold break-words whitespace-pre-wrap">{value}</dd>
          </div>
        ))}
      </dl>
      <Button
        variant="plain"
        size="none"
        className={cn(frameButton({ tone: 'line' }), 'mt-10')}
        onClick={onReset}
      >
        다시 쓰기
      </Button>
    </div>
  )
}
