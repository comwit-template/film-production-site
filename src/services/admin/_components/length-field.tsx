'use client'

import { useState } from 'react'
import { Input } from '@/lib/components/ui/input'
import { formatLength, parseLength } from '@/lib/site'

/** 1:30 처럼 적는 길이. 적는 동안에는 글자 그대로 두고, 읽을 수 있을 때만 넘긴다. */
export function LengthField({
  label,
  seconds,
  onChange,
}: {
  label?: string
  seconds: number | null
  onChange(seconds: number): void
}) {
  const [text, setText] = useState(seconds === null ? '' : formatLength(seconds))
  const wrong = text !== '' && parseLength(text) === null
  return (
    <Input
      aria-label={label}
      aria-invalid={wrong || undefined}
      inputMode="numeric"
      placeholder="1:30"
      value={text}
      maxLength={5}
      onChange={(event) => {
        setText(event.target.value)
        const next = parseLength(event.target.value)
        if (next !== null) onChange(next)
      }}
      onBlur={() => {
        const next = parseLength(text)
        if (next !== null) setText(formatLength(next))
      }}
    />
  )
}
