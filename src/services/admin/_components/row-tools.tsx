'use client'

import { ArrowDownIcon, ArrowUpIcon, Trash2Icon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'

/** 줄 하나를 위아래로 옮기고 뺀다. */
export function RowTools<T>({
  list,
  index,
  name,
  min = 0,
  onChange,
}: {
  list: T[]
  index: number
  name: string
  /** 이보다 적게 남길 수 없다. */
  min?: number
  onChange(list: T[]): void
}) {
  function move(to: number) {
    const next = [...list]
    next.splice(to, 0, ...next.splice(index, 1))
    onChange(next)
  }
  return (
    <div className="flex shrink-0">
      <Button
        variant="ghost"
        size="icon"
        aria-label={`${name} 위로`}
        disabled={index === 0}
        onClick={() => move(index - 1)}
      >
        <ArrowUpIcon />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`${name} 아래로`}
        disabled={index === list.length - 1}
        onClick={() => move(index + 1)}
      >
        <ArrowDownIcon />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`${name} 빼기`}
        disabled={list.length <= min}
        onClick={() => onChange(list.filter((_, i) => i !== index))}
      >
        <Trash2Icon />
      </Button>
    </div>
  )
}
