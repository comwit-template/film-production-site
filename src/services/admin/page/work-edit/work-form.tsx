'use client'

import { useState, type FormEvent } from 'react'
import { Alert } from '@/lib/components/ui/alert'
import { Button } from '@/lib/components/ui/button'
import { Input } from '@/lib/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/lib/components/ui/select'
import { Switch } from '@/lib/components/ui/switch'
import { Textarea } from '@/lib/components/ui/textarea'
import { TextField } from '@/lib/components/ui/text-field'
import { siteCopy, workSchema, type WorkInput, type WorkView } from '@/lib/site'
import { AdminSection, CreditList, LengthField } from '@/services/admin/_components'
import { useAdminSite } from '@/services/admin/state/site'
import { useAdminWork } from '@/services/admin/state/work'
import { CutList } from './cut-list'

type Draft = Omit<WorkInput, 'seconds'> & { seconds: number | null }
const { fictional, fictionalNote, making, story } = siteCopy.work
const EMPTY: Draft = {
  title: '',
  kind: '',
  seconds: null,
  summary: '',
  story: '',
  making: '',
  period: '',
  video: '',
  cuts: [],
  credits: [],
  fictional: false,
  published: true,
}
const switchRow = 'flex items-center justify-between gap-4 text-body-sm font-semibold'

export function WorkForm({ work }: { work: WorkView | null }) {
  const [draft, setDraft] = useState<Draft>(work ?? EMPTY)
  const [error, setError] = useState<string | null>(null)
  const state = useAdminWork((s) => ({ isSaving: s.isSaving, actions: s.actions }))
  const site = useAdminSite((s) => ({ content: s.content.load() }))
  const patch = (change: Partial<Draft>) => setDraft((current) => ({ ...current, ...change }))
  const offered = site.content.data?.about.kinds.map(({ title }) => title) ?? []
  // 종류 이름을 고친 뒤에도 이 작업에 적힌 옛 종류는 고를 수 있게 남긴다.
  const kinds = [...new Set([...offered, ...(draft.kind ? [draft.kind] : [])])]

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (draft.seconds === null) return setError('영상 길이를 1:30처럼 적어 주세요.')
    const parsed = workSchema.safeParse(draft)
    setError(parsed.success ? null : parsed.error.issues[0].message)
    if (parsed.success) await state.actions.save(work?.id ?? null, parsed.data)
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-6">
      <AdminSection title="작업">
        <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr_110px]">
          <TextField label="제목" required>
            <Input
              value={draft.title}
              maxLength={24}
              onChange={(event) => patch({ title: event.target.value })}
            />
          </TextField>
          <TextField label="종류" required>
            <Select value={draft.kind} onValueChange={(kind) => patch({ kind })}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="고르기" />
              </SelectTrigger>
              <SelectContent>
                {kinds.map((kind) => (
                  <SelectItem key={kind} value={kind}>
                    {kind}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </TextField>
          <TextField label="영상 길이" required>
            <LengthField seconds={draft.seconds} onChange={(seconds) => patch({ seconds })} />
          </TextField>
        </div>
        <TextField
          label="영상 주소"
          helperText="유튜브나 비메오 주소, mp4 주소를 넣으면 작업 화면에서 바로 틀어요. 비우면 장면 사진만 보여요."
        >
          <Input
            type="url"
            value={draft.video}
            maxLength={500}
            placeholder="https://"
            onChange={(event) => patch({ video: event.target.value })}
          />
        </TextField>
      </AdminSection>

      <AdminSection
        title="장면"
        description="사진마다 영상에서 나오는 시각을 적어 주세요. 첫 장면이 대표 사진이에요."
      >
        <CutList cuts={draft.cuts} onChange={(cuts) => patch({ cuts })} />
      </AdminSection>

      <AdminSection title="내용">
        <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
          <TextField label="한 줄 소개" required>
            <Input
              value={draft.summary}
              maxLength={80}
              onChange={(event) => patch({ summary: event.target.value })}
            />
          </TextField>
          <TextField label="만든 기간">
            <Input
              value={draft.period}
              maxLength={20}
              placeholder="6주"
              onChange={(event) => patch({ period: event.target.value })}
            />
          </TextField>
        </div>
        <TextField label={story} required>
          <Textarea
            rows={4}
            value={draft.story}
            maxLength={600}
            onChange={(event) => patch({ story: event.target.value })}
          />
        </TextField>
        <TextField label={making} required>
          <Textarea
            rows={4}
            value={draft.making}
            maxLength={600}
            onChange={(event) => patch({ making: event.target.value })}
          />
        </TextField>
      </AdminSection>

      <AdminSection title="만든 사람">
        <CreditList people={draft.credits} max={12} onChange={(credits) => patch({ credits })} />
      </AdminSection>

      <AdminSection title="보여 주기">
        <label className={switchRow}>
          <span>
            {fictional}이라고 적기
            <span className="mt-1 block font-normal text-muted-foreground">
              켜 두면 “{fictionalNote}”라고 보여요. 실제 작업이면 꺼 주세요.
            </span>
          </span>
          <Switch
            checked={draft.fictional}
            onCheckedChange={(checked) => patch({ fictional: checked })}
          />
        </label>
        <label className={`${switchRow} border-t border-border pt-4`}>
          홈페이지에 공개
          <Switch
            checked={draft.published}
            onCheckedChange={(published) => patch({ published })}
          />
        </label>
      </AdminSection>

      {error ? <Alert tone="destructive">{error}</Alert> : null}
      <div className="flex justify-between">
        {work ? (
          <Button
            variant="ghost"
            className="text-destructive-strong"
            disabled={state.isSaving}
            onClick={() => state.actions.remove(work.id)}
          >
            지우기
          </Button>
        ) : null}
        <Button type="submit" size="lg" className="ml-auto" disabled={state.isSaving}>
          {state.isSaving ? '저장 중…' : work ? '저장' : '등록'}
        </Button>
      </div>
    </form>
  )
}
