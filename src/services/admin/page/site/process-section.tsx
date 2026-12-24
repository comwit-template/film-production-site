'use client'

import { Button } from '@/lib/components/ui/button'
import { Input } from '@/lib/components/ui/input'
import { Textarea } from '@/lib/components/ui/textarea'
import { TextField } from '@/lib/components/ui/text-field'
import { CENTER, type SiteContent } from '@/lib/site'
import { AdminSection, FocusPicker, PhotoField, RowTools } from '@/services/admin/_components'

type Process = SiteContent['process']
const MAX = 8

export function ProcessSection({
  process,
  onChange,
}: {
  process: Process
  onChange(change: Partial<Process>): void
}) {
  const { steps, prices } = process
  const step = (index: number, change: Partial<Process['steps'][number]>) =>
    onChange({ steps: steps.map((item, i) => (i === index ? { ...item, ...change } : item)) })
  const price = (index: number, change: Partial<Process['prices'][number]>) =>
    onChange({ prices: prices.map((item, i) => (i === index ? { ...item, ...change } : item)) })
  return (
    <>
      <AdminSection title="만드는 순서" description="걸리는 주 수만큼 막대가 길어져요. 며칠이면 0.5로 적어 주세요.">
        <TextField label="큰 글씨" required>
          <Input
            value={process.title}
            maxLength={40}
            onChange={(event) => onChange({ title: event.target.value })}
          />
        </TextField>
        <TextField label="설명" required>
          <Textarea
            rows={3}
            value={process.body}
            maxLength={200}
            onChange={(event) => onChange({ body: event.target.value })}
          />
        </TextField>
        <ul className="divide-y divide-border">
          {steps.map((item, index) => (
            <li key={index} className="grid gap-3 py-4 sm:grid-cols-[150px_1fr]">
              <div className="max-sm:w-40">
                <PhotoField
                  label={`${item.title || `${index + 1}번째 순서`} 사진`}
                  image={item.image}
                  onChange={(image) => step(index, { image, focus: CENTER })}
                />
                {item.image ? (
                  <Button variant="ghost" size="sm" onClick={() => step(index, { image: null })}>
                    사진 빼기
                  </Button>
                ) : null}
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <Input
                      aria-label={`${index + 1}번째 순서 이름`}
                      placeholder="이름"
                      value={item.title}
                      maxLength={16}
                      onChange={(event) => step(index, { title: event.target.value })}
                    />
                  </div>
                  <div className="w-20 shrink-0">
                    <Input
                      type="number"
                      aria-label={`${index + 1}번째 순서에 걸리는 주`}
                      min={0.5}
                      max={26}
                      step={0.5}
                      value={item.weeks}
                      onChange={(event) => step(index, { weeks: Number(event.target.value) })}
                    />
                  </div>
                  <span className="text-body-sm">주</span>
                  <RowTools
                    list={steps}
                    index={index}
                    min={1}
                    name={item.title || `${index + 1}번째 순서`}
                    onChange={(next) => onChange({ steps: next })}
                  />
                </div>
                <Textarea
                  aria-label={`${index + 1}번째 순서 설명`}
                  rows={2}
                  value={item.body}
                  maxLength={160}
                  onChange={(event) => step(index, { body: event.target.value })}
                />
                {item.image ? (
                  <FocusPicker
                    image={item.image}
                    focus={item.focus}
                    onChange={(focus) => step(index, { focus })}
                  />
                ) : null}
              </div>
            </li>
          ))}
        </ul>
        {steps.length < MAX ? (
          <Button
            variant="outline"
            onClick={() => onChange({ steps: [...steps, { title: '', weeks: 1, body: '', image: null, focus: CENTER }] })}
          >
            순서 추가
          </Button>
        ) : null}
      </AdminSection>

      <AdminSection title="시작 가격" description="모두 빼면 화면에 나오지 않아요.">
        <ul className="space-y-2">
          {prices.map((item, index) => (
            <li key={index} className="grid grid-cols-[1fr_1fr_auto] gap-2 sm:grid-cols-[1.2fr_1.2fr_90px_auto]">
              <Input
                aria-label={`${index + 1}번째 가격 이름`}
                placeholder="15 – 30초 광고"
                value={item.title}
                maxLength={20}
                onChange={(event) => price(index, { title: event.target.value })}
              />
              <Input
                aria-label={`${index + 1}번째 시작 가격`}
                placeholder="400만 원부터"
                value={item.price}
                maxLength={20}
                onChange={(event) => price(index, { price: event.target.value })}
              />
              <div className="max-sm:row-start-2">
                <Input
                  aria-label={`${index + 1}번째 제작 기간`}
                  placeholder="4주"
                  value={item.period}
                  maxLength={16}
                  onChange={(event) => price(index, { period: event.target.value })}
                />
              </div>
              <RowTools
                list={prices}
                index={index}
                name={item.title || `${index + 1}번째 가격`}
                onChange={(next) => onChange({ prices: next })}
              />
            </li>
          ))}
        </ul>
        {prices.length < MAX ? (
          <Button
            variant="outline"
            onClick={() => onChange({ prices: [...prices, { title: '', price: '', period: '' }] })}
          >
            가격 추가
          </Button>
        ) : null}
      </AdminSection>
    </>
  )
}
