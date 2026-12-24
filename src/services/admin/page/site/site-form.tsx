'use client'

import { useState, type FormEvent } from 'react'
import { Alert } from '@/lib/components/ui/alert'
import { Button } from '@/lib/components/ui/button'
import { Input } from '@/lib/components/ui/input'
import { Textarea } from '@/lib/components/ui/textarea'
import { toast } from '@/lib/components/ui/toast'
import { TextField } from '@/lib/components/ui/text-field'
import { siteContentSchema, siteCopy, type SiteContent } from '@/lib/site'
import { AdminPageHeader, AdminSection, CreditList, PhotoPair } from '@/services/admin/_components'
import { useAdminSite } from '@/services/admin/state/site'
import { HeroSection } from './hero-section'
import { KindList } from './kind-list'
import { ProcessSection } from './process-section'

const COMPANY = [
  ['name', '회사 이름'],
  ['phone', '전화번호'],
  ['email', '이메일'],
  ['hours', '일하는 시간'],
  ['owner', '대표'],
  ['businessNumber', '사업자등록번호'],
  ['address', '주소'],
] as const
const OPTIONAL = ['email', 'hours']
const CHOICES = ['lengths', 'budgets', 'timings'] as const
const { form, label: names } = siteCopy
const choiceNames = {
  lengths: form.length.name,
  budgets: form.budget.name,
  timings: form.timing.name,
}
const lines = (text: string) => text.split('\n').map((line) => line.trim()).filter(Boolean)

export function SiteForm({ content }: { content: SiteContent }) {
  const [draft, setDraft] = useState(content)
  /** 적는 동안에는 글자 그대로 두고, 저장할 때 한 줄씩 나눈다. */
  const [choices, setChoices] = useState({
    lengths: content.choices.lengths.join('\n'),
    budgets: content.choices.budgets.join('\n'),
    timings: content.choices.timings.join('\n'),
  })
  const [error, setError] = useState<string | null>(null)
  const site = useAdminSite((state) => ({ isSaving: state.isSaving, actions: state.actions }))
  const { company, about, contact } = draft

  /** 한 묶음에서 바뀐 칸만 갈아 끼운다. */
  function patch<K extends 'company' | 'hero' | 'process' | 'about' | 'contact'>(
    key: K,
    change: Partial<SiteContent[K]>,
  ) {
    setDraft((current) => ({ ...current, [key]: { ...current[key], ...change } }))
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const parsed = siteContentSchema.safeParse({
      ...draft,
      choices: {
        lengths: lines(choices.lengths),
        budgets: lines(choices.budgets),
        timings: lines(choices.timings),
      },
    })
    setError(parsed.success ? null : parsed.error.issues[0].message)
    if (!parsed.success) toast.error(parsed.error.issues[0].message)
    else await site.actions.save(parsed.data)
  }

  const saveButton = (
    <Button type="submit" size="lg" disabled={site.isSaving}>
      {site.isSaving ? '저장 중…' : '저장'}
    </Button>
  )
  return (
    <form noValidate onSubmit={submit} className="space-y-6">
      <AdminPageHeader title="회사 정보와 화면" action={saveButton} />

      <HeroSection hero={draft.hero} onChange={(change) => patch('hero', change)} />

      <AdminSection title="회사 정보">
        <div className="grid gap-4 sm:grid-cols-2">
          {COMPANY.map(([key, label]) => (
            <TextField
              key={key}
              label={label}
              required={!OPTIONAL.includes(key)}
              className={key === 'address' ? 'sm:col-span-2' : undefined}
            >
              <Input
                value={company[key]}
                onChange={(event) => patch('company', { [key]: event.target.value })}
              />
            </TextField>
          ))}
        </div>
      </AdminSection>

      <ProcessSection process={draft.process} onChange={(change) => patch('process', change)} />

      <AdminSection title={names.about}>
        <PhotoPair
          label="촬영 현장"
          image={about.photo}
          tall={about.photoTall}
          onChange={({ image = about.photo, tall = about.photoTall }) =>
            patch('about', { photo: image, photoTall: tall })
          }
        />
        <TextField label="큰 글씨" required>
          <Input
            value={about.title}
            maxLength={60}
            onChange={(event) => patch('about', { title: event.target.value })}
          />
        </TextField>
        <TextField label="소개 글" required>
          <Textarea
            rows={5}
            value={about.body}
            maxLength={500}
            onChange={(event) => patch('about', { body: event.target.value })}
          />
        </TextField>
      </AdminSection>

      <AdminSection
        title="만드는 영상의 종류"
        description="작업의 종류와 문의에서 고르는 답으로도 나와요."
      >
        <KindList kinds={about.kinds} onChange={(kinds) => patch('about', { kinds })} />
      </AdminSection>

      <AdminSection title="함께하는 사람">
        <CreditList
          people={about.people}
          max={20}
          onChange={(people) => patch('about', { people })}
        />
      </AdminSection>

      <AdminSection
        title="문의에서 고르는 답"
        description="한 줄에 하나씩 적어 주세요. 이미 받은 문의는 바뀌지 않아요."
      >
        <div className="grid gap-4 sm:grid-cols-3">
          {CHOICES.map((key) => (
            <TextField key={key} label={choiceNames[key]} required>
              <Textarea
                rows={6}
                value={choices[key]}
                onChange={(event) =>
                  setChoices((current) => ({ ...current, [key]: event.target.value }))
                }
              />
            </TextField>
          ))}
        </div>
      </AdminSection>

      <AdminSection title="맨 아래 문의 안내">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="큰 글씨" required>
            <Input
              value={contact.title}
              maxLength={30}
              onChange={(event) => patch('contact', { title: event.target.value })}
            />
          </TextField>
          <TextField label="작은 글씨" required>
            <Input
              value={contact.body}
              maxLength={80}
              onChange={(event) => patch('contact', { body: event.target.value })}
            />
          </TextField>
        </div>
      </AdminSection>

      {error ? <Alert tone="destructive">{error}</Alert> : null}
      <div className="flex justify-end">{saveButton}</div>
    </form>
  )
}
