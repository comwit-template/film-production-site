'use client'

import { Button } from '@/lib/components/ui/button'
import { Input } from '@/lib/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/lib/components/ui/select'
import { TextField } from '@/lib/components/ui/text-field'
import type { SiteContent } from '@/lib/site'
import { AdminSection, PhotoField, PhotoPair } from '@/services/admin/_components'
import { useAdminWork } from '@/services/admin/state/work'

type Hero = SiteContent['hero']
const NONE = 'none'
const PLACES = [
  ['base', '바닥 자리 (넓은 화면)'],
  ['size', '크기 (넓은 화면)'],
  ['baseTall', '바닥 자리 (휴대폰)'],
  ['sizeTall', '크기 (휴대폰)'],
] as const

export function HeroSection({ hero, onChange }: { hero: Hero; onChange(change: Partial<Hero>): void }) {
  const work = useAdminWork((state) => ({ list: state.list.load({ page: 1, limit: 100 }) }))
  const { rider } = hero
  return (
    <AdminSection
      title="첫 장면"
      description="가로로 아주 넓은 사진일수록 오래 흘러요. 가로가 세로의 세 배 넘는 사진이 좋아요."
    >
      <PhotoPair
        label="첫 장면"
        image={hero.photo}
        tall={hero.photoTall}
        onChange={({ image = hero.photo, tall = hero.photoTall }) =>
          onChange({ photo: image, photoTall: tall })
        }
      />
      <div className="grid gap-4 sm:grid-cols-[200px_1fr]">
        <div className="space-y-2">
          <PhotoField
            label="지나가는 것"
            image={rider?.image ?? null}
            alpha
            className="[&_img]:object-contain"
            onChange={(image) =>
              onChange({
                rider: rider ? { ...rider, image } : { image, base: 70, size: 8, baseTall: 74, sizeTall: 6 },
              })
            }
          />
          <div className="flex items-center justify-between">
            <p className="text-label text-muted-foreground">배경을 지운 사진</p>
            {rider ? (
              <Button variant="ghost" size="sm" onClick={() => onChange({ rider: null })}>
                빼기
              </Button>
            ) : null}
          </div>
        </div>
        {rider ? (
          <div className="grid grid-cols-2 content-start gap-4">
            {PLACES.map(([key, label]) => (
              <TextField key={key} label={label} helperText="사진 높이의 %">
                <Input
                  type="number"
                  min={1}
                  max={100}
                  step={0.1}
                  value={rider[key]}
                  onChange={(event) =>
                    onChange({ rider: { ...rider, [key]: Number(event.target.value) } })
                  }
                />
              </TextField>
            ))}
          </div>
        ) : null}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="장면 아래에 적는 작업">
          <Select
            value={hero.workId ?? NONE}
            onValueChange={(id) => onChange({ workId: id === NONE ? null : id })}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NONE}>회사 이름을 적기</SelectItem>
              {work.list.data.items.map(({ id, title }) => (
                <SelectItem key={id} value={id}>
                  {title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </TextField>
        <TextField label="첫 장면에 표시할 제작 분야" required>
          <Input
            value={hero.line}
            maxLength={80}
            onChange={(event) => onChange({ line: event.target.value })}
          />
        </TextField>
      </div>
    </AdminSection>
  )
}
