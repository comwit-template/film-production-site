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
    ...(sent.note ? [['제작 요청 사항', sent.note]] : []),
    ...(sent.photoCount ? [[form.photos.name, `${sent.photoCount}장`]] : []),
  ]
  return (
    <div>
      <h2 ref={title} tabIndex={-1} className="type-title text-[clamp(30px,3.2vw,60px)]! outline-none">
        {sampleSite ? '문의는 접수되지 않았습니다.' : '문의를 접수했습니다.'}
      </h2>
      <p className="type-body mt-[0.8em]">
        {sampleSite
          ? '작성 내용 미리보기입니다. 제작팀에 내용과 사진을 전송하지 않았습니다.'
          : '문의 내용을 확인한 뒤 남겨 주신 연락처로 답변드립니다.'}
      </p>
      {sent.failedPhotos ? (
        <p role="alert" className="mt-3 text-[17px] font-bold text-destructive-strong">
          사진 {sent.failedPhotos}장{sampleSite ? '을 읽지 못했습니다.' : '을 첨부하지 못했습니다. 상담 때 알려 주세요.'}
        </p>
      ) : null}
      <dl className="mt-10 border-t border-ink text-[17px]">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-6 border-b border-hair py-3.5">
            <dt className="shrink-0 text-mute">{label}</dt>
            <dd className="min-w-0 text-right font-semibold break-words whitespace-pre-wrap">{value}</dd>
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
