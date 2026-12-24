'use client'

import type { MouseEvent } from 'react'
import { Button } from '@/lib/components/ui/button'
import type { ImageAsset } from '@/lib/image'
import { focusStyle, type Focus } from '@/lib/site'

/** 왼쪽 사진에서 남길 자리를 누르면 오른쪽에 막대로 잘린 모습이 보인다. */
export function FocusPicker({
  image,
  focus,
  onChange,
}: {
  image: ImageAsset
  focus: Focus
  onChange(focus: Focus): void
}) {
  const src = image.thumb ?? image.url
  function pick(event: MouseEvent<HTMLButtonElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    const part = (at: number, size: number) => Math.round(Math.min(1, Math.max(0, at / size)) * 100)
    onChange({
      x: part(event.clientX - box.left, box.width),
      y: part(event.clientY - box.top, box.height),
    })
  }
  return (
    <div className="flex items-center gap-3">
      <Button
        variant="plain"
        size="none"
        aria-label="막대에서 보일 자리 고르기"
        className="relative w-28 shrink-0 cursor-crosshair overflow-hidden rounded-none active:scale-100"
        onClick={pick}
      >
        <img src={src} alt="" className="w-full" />
        <span
          className="absolute size-3 -translate-1/2 rounded-full border-2 border-white bg-dot"
          style={{ left: `${focus.x}%`, top: `${focus.y}%` }}
        />
      </Button>
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex h-10 gap-0.5">
          {['w-10', 'min-w-0 flex-1'].map((width) => (
            <img
              key={width}
              src={src}
              alt=""
              className={`${width} h-full object-cover`}
              style={focusStyle(focus)}
            />
          ))}
        </div>
        <p className="text-label text-muted-foreground">사진을 눌러 막대에서 보일 자리를 정해요.</p>
      </div>
    </div>
  )
}
