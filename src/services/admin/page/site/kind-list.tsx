'use client'

import { Button } from '@/lib/components/ui/button'
import { Input } from '@/lib/components/ui/input'
import type { SiteContent } from '@/lib/site'
import { RowTools } from '@/services/admin/_components'

type Kind = SiteContent['about']['kinds'][number]
const MAX = 8

export function KindList({ kinds, onChange }: { kinds: Kind[]; onChange(kinds: Kind[]): void }) {
  const replace = (index: number, change: Partial<Kind>) =>
    onChange(kinds.map((item, i) => (i === index ? { ...item, ...change } : item)))
  return (
    <>
      <ul className="space-y-3">
        {kinds.map((kind, index) => (
          <li key={index} className="grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-[150px_1fr_auto]">
            <Input
              aria-label={`${index + 1}번째 종류`}
              value={kind.title}
              maxLength={12}
              onChange={(event) => replace(index, { title: event.target.value })}
            />
            <div className="max-sm:col-span-2 max-sm:row-start-2">
              <Input
                aria-label={`${index + 1}번째 종류 설명`}
                value={kind.body}
                maxLength={120}
                onChange={(event) => replace(index, { body: event.target.value })}
              />
            </div>
            <RowTools
              list={kinds}
              index={index}
              min={1}
              name={kind.title || `${index + 1}번째 종류`}
              onChange={onChange}
            />
          </li>
        ))}
      </ul>
      {kinds.length < MAX ? (
        <Button variant="outline" onClick={() => onChange([...kinds, { title: '', body: '' }])}>
          종류 추가
        </Button>
      ) : null}
    </>
  )
}
