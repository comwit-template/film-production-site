'use client'

import { Input } from '@/lib/components/ui/input'
import { CENTER, type WorkInput } from '@/lib/site'
import { FocusPicker, LengthField, PhotoField, RowTools } from '@/services/admin/_components'

type Cut = WorkInput['cuts'][number]
const MAX = 8

/** 장면 사진과 그 장면이 나오는 시각. 첫 장이 대표 사진이다. */
export function CutList({ cuts, onChange }: { cuts: Cut[]; onChange(cuts: Cut[]): void }) {
  const replace = (index: number, change: Partial<Cut>) =>
    onChange(cuts.map((cut, i) => (i === index ? { ...cut, ...change } : cut)))
  return (
    <>
      {cuts.length ? (
        <ul className="divide-y divide-border">
          {cuts.map((cut, index) => (
            <li key={cut.image.url + index} className="grid gap-4 py-4 first:pt-0 sm:grid-cols-[200px_1fr]">
              <PhotoField
                label={cut.label || `장면 ${index + 1}`}
                image={cut.image}
                className="max-sm:w-52 [&_button]:aspect-video"
                onChange={(image) => replace(index, { image, focus: CENTER })}
              />
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-20 shrink-0">
                    <LengthField
                      label={`장면 ${index + 1}이 나오는 시각`}
                      seconds={cut.at}
                      onChange={(at) => replace(index, { at })}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Input
                      aria-label={`장면 ${index + 1} 이름`}
                      placeholder="장면 이름"
                      value={cut.label}
                      maxLength={20}
                      onChange={(event) => replace(index, { label: event.target.value })}
                    />
                  </div>
                  <RowTools
                    list={cuts}
                    index={index}
                    name={cut.label || `장면 ${index + 1}`}
                    onChange={onChange}
                  />
                </div>
                <FocusPicker image={cut.image} focus={cut.focus} onChange={(focus) => replace(index, { focus })} />
              </div>
            </li>
          ))}
        </ul>
      ) : null}
      {cuts.length < MAX ? (
        <PhotoField
          label="새 장면"
          image={null}
          className="w-52 [&_button]:aspect-video"
          onChange={(image) =>
            onChange([
              ...cuts,
              { image, label: `장면 ${cuts.length + 1}`, at: cuts.length ? cuts.at(-1)!.at + 5 : 0, focus: CENTER },
            ])
          }
        />
      ) : null}
    </>
  )
}
