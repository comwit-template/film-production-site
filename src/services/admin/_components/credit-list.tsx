'use client'

import { Button } from '@/lib/components/ui/button'
import { Input } from '@/lib/components/ui/input'
import { RowTools } from './row-tools'

type Credit = { role: string; name: string }

/** 맡은 일과 이름. */
export function CreditList({
  people,
  max,
  onChange,
}: {
  people: Credit[]
  max: number
  onChange(people: Credit[]): void
}) {
  const replace = (index: number, change: Partial<Credit>) =>
    onChange(people.map((person, i) => (i === index ? { ...person, ...change } : person)))
  return (
    <>
      {people.length ? (
        <ul className="space-y-2">
          {people.map(({ role, name }, index) => (
            <li key={index} className="flex items-center gap-2">
              <div className="w-28 shrink-0 sm:w-40">
                <Input
                  aria-label={`${index + 1}번째 사람이 맡은 일`}
                  placeholder="맡은 일"
                  value={role}
                  maxLength={16}
                  onChange={(event) => replace(index, { role: event.target.value })}
                />
              </div>
              <div className="min-w-0 flex-1">
                <Input
                  aria-label={`${index + 1}번째 사람 이름`}
                  placeholder="이름"
                  value={name}
                  maxLength={24}
                  onChange={(event) => replace(index, { name: event.target.value })}
                />
              </div>
              <RowTools
                list={people}
                index={index}
                name={name || `${index + 1}번째 사람`}
                onChange={onChange}
              />
            </li>
          ))}
        </ul>
      ) : null}
      {people.length < max ? (
        <Button variant="outline" onClick={() => onChange([...people, { role: '', name: '' }])}>
          사람 추가
        </Button>
      ) : null}
    </>
  )
}
