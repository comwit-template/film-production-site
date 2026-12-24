import { readFileSync } from 'node:fs'
import sharp from 'sharp'
import { expect, it } from 'vitest'
import { sampleData } from '@/lib/sample-site'
import {
  formatLength,
  formatPhone,
  formatTimecode,
  inquirySchema,
  parseLength,
  parseVideo,
  siteContentSchema,
  workId,
  workSchema,
} from '@/lib/site'
import { SETUP_PROMPT } from '@/lib/setup-prompt'
import { sampleImages } from '../scripts/seed/site'

const { content, works } = sampleData

it('견본은 관리자 입력 한도를 지키고, 사진 파일의 비율이 적어 둔 크기와 같다', async () => {
  expect(siteContentSchema.parse(content)).toEqual(content)
  for (const { id, ...work } of works) {
    expect(workId.safeParse(id).success, id).toBe(true)
    expect(workSchema.parse(work)).toEqual(work)
  }
  for (const image of sampleImages()) {
    const { width, height } = await sharp(`public${image.url}`).metadata()
    expect({ width, height }, image.url).toEqual({ width: image.width, height: image.height })
    const small = await sharp(`public${image.thumb}`).metadata()
    // 아주 넓은 장면의 작은 사진은 높이가 낮아 1px 만 달라도 비율이 크게 달라진다.
    expect(Math.abs((small.width! * height!) / width! - small.height!), image.thumb).toBeLessThan(1)
  }
  expect(new Set(works.map((work) => work.id)).size).toBe(works.length)
})

it('첫 장면은 옆으로 흐를 만큼 넓고, 휴대폰에서 쓸 세로 사진이 있다', () => {
  const { photo, photoTall, workId: shown } = content.hero
  expect(photo.width / photo.height).toBeGreaterThan(2.2)
  expect(photoTall && photoTall.height > photoTall.width).toBe(true)
  if (shown) expect(works.map(({ id }) => id)).toContain(shown)
})

it('작업의 종류는 소개에 적은 종류 안에 있다', () => {
  const kinds = content.about.kinds.map(({ title }) => title)
  for (const { id, kind } of works) expect(kinds, id).toContain(kind)
})

it('지어낸 작업에는 견본이라고 적는다', () => {
  // 견본 상호와 연락처를 그대로 쓰는 동안에는 작업도 견본이다. 실제 회사로 바꾸면 이 검사는 지나간다.
  if (content.company.name !== 'Slow Pan') return
  expect(works.every((work) => work.fictional)).toBe(true)
  expect(content.company.phone).toBe('010-0000-0000')
  expect(content.company.businessNumber).toBe('000-00-00000')
})

it('관리자가 적은 답이 비거나 겹치면 저장하지 않는다', () => {
  const save = (change: Partial<typeof content.choices>) =>
    siteContentSchema.safeParse({ ...content, choices: { ...content.choices, ...change } }).success
  expect(save({})).toBe(true)
  expect(save({ budgets: [] })).toBe(false)
  expect(save({ lengths: ['15초', '15초'] })).toBe(false)
  const [kind] = content.about.kinds
  const about = { ...content.about, kinds: [kind, kind] }
  expect(siteContentSchema.safeParse({ ...content, about }).success).toBe(false)
})

it('장면은 시각 순서이고 영상 길이 안에 있어야 한다', () => {
  const { id: _id, ...work } = works[0]
  const [cut] = work.cuts
  const save = (change: object) => workSchema.safeParse({ ...work, ...change }).success
  expect(save({ cuts: [{ ...cut, at: 0 }, { ...cut, at: 5 }] })).toBe(true)
  expect(save({ cuts: [{ ...cut, at: 5 }, { ...cut, at: 5 }] })).toBe(false)
  expect(save({ cuts: [{ ...cut, at: work.seconds }] })).toBe(false)
  expect(save({ cuts: [] })).toBe(false)
  expect(save({ video: 'https://example.com/watch' })).toBe(false)
  expect(save({ video: 'https://youtu.be/aaaaaaaaaaa' })).toBe(true)
})

it('길이와 시각을 읽고 쓴다', () => {
  expect([15, 90, 180, 600].map(formatLength)).toEqual(['0:15', '1:30', '3:00', '10:00'])
  expect(['1:30', '0:15', '45', '3:00'].map(parseLength)).toEqual([90, 15, 45, 180])
  expect(['', '1:', '1:75', '일분', '1:2:3'].map(parseLength)).toEqual([null, null, null, null, null])
  expect(formatTimecode(0)).toBe('00:00:00:00')
  expect(formatTimecode(12.5)).toBe('00:00:12:12')
  expect(formatTimecode(3661)).toBe('01:01:01:00')
})

it('유튜브, 비메오, 영상 파일의 주소만 그 자리에서 트는 주소로 바꾼다', () => {
  const src = (url: string, start?: number) => parseVideo(url, start)?.src
  for (const url of [
    'https://www.youtube.com/watch?v=aaaaaaaaaaa&t=3',
    'https://youtu.be/aaaaaaaaaaa?si=x',
    'https://m.youtube.com/shorts/aaaaaaaaaaa',
  ])
    expect(src(url, 34), url).toMatch(/^https:\/\/www\.youtube-nocookie\.com\/embed\/aaaaaaaaaaa\?.*start=34$/)
  expect(src('https://vimeo.com/123456789', 5)).toBe(
    'https://player.vimeo.com/video/123456789?autoplay=1&dnt=1#t=5s',
  )
  expect(src('https://vimeo.com/123456789/abcdef1234')).toContain('&h=abcdef1234')
  expect(parseVideo('https://assets.example.com/film.mp4', 7)).toEqual({
    kind: 'file',
    src: 'https://assets.example.com/film.mp4#t=7',
  })
  for (const url of ['', 'film.mp4', 'http://youtu.be/aaaaaaaaaaa', 'https://youtube.com/@channel', 'javascript:alert(1)', 'https://example.com/a'])
    expect(parseVideo(url), url).toBeNull()
})

it('세팅 프롬프트가 어디서나 줄까지 같고, 빈칸이 5~8줄이다', () => {
  expect(SETUP_PROMPT.length).toBeLessThanOrEqual(1000)
  const blanks = SETUP_PROMPT.split('\n').filter((line) => line.endsWith(':'))
  expect(blanks.length).toBeGreaterThanOrEqual(5)
  expect(blanks.length).toBeLessThanOrEqual(8)
  expect(readFileSync('README.md', 'utf8')).toContain(SETUP_PROMPT)
  const quoted = readFileSync('AGENTS.md', 'utf8').replaceAll(/^ *> ?/gm, '')
  expect(quoted).toContain(SETUP_PROMPT)
})

it('전화번호를 읽기 좋은 모양으로 바꾼다', () => {
  expect(formatPhone('01012345678')).toBe('010-1234-5678')
  expect(formatPhone('0212345678')).toBe('02-1234-5678')
  expect(formatPhone('021234567')).toBe('02-123-4567')
  expect(formatPhone('010-1234-56789')).toBe('010-1234-5678')
  expect(formatPhone('0101')).toBe('010-1')
  const parsed = inquirySchema.safeParse({
    workIds: [],
    kinds: [content.about.kinds[0].title],
    length: content.choices.lengths[0],
    budget: content.choices.budgets[0],
    timing: content.choices.timings[0],
    company: '미정',
    name: '홍길동',
    phone: '01000000000',
    email: '',
    note: '',
    agreed: true,
  })
  expect(parsed.data?.phone).toBe('010-0000-0000')
})
