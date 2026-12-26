import { z } from 'zod'
import { parseVideo } from './video'

export { siteCopy } from './copy'
export { parseVideo } from './video'

/** 고객 화면, 관리자, 견본, DB가 함께 쓰는 내용의 모양과 입력 한도. */

const line = (max: number) =>
  z
    .string()
    .trim()
    .min(1, '비어 있는 칸이 있어요.')
    .max(max, `${max}자까지 입력할 수 있습니다.`)
const optional = (max: number) => z.string().trim().max(max, `${max}자까지 입력할 수 있습니다.`)
const link = z.string().max(500).regex(/^(https:\/\/|\/[^/])/, '사진 주소가 올바르지 않아요.')

export const photoSchema = z.object({
  url: link,
  width: z.number().int().positive().max(10000),
  height: z.number().int().positive().max(10000),
  thumb: link.optional(),
})

/** 사진을 좁게 자를 때 남길 자리. 왼쪽 위에서부터의 %. */
export const focus = z.object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100) })
export type Focus = z.infer<typeof focus>
export const CENTER: Focus = { x: 50, y: 50 }
export const focusStyle = ({ x, y }: Focus) => ({ objectPosition: `${x}% ${y}%` })

/** 하나만 고르는 답들. 같은 답이 두 번 있으면 어느 것을 눌렀는지 알 수 없다. */
const unique = (list: string[]) => new Set(list).size === list.length
const options = z
  .array(line(16))
  .min(1, '고를 답을 하나 이상 적어 주세요.')
  .max(10, '답은 10개까지 넣을 수 있어요.')
  .refine(unique, '같은 답이 두 번 있어요.')

export const workId = z.string().regex(/^[a-z0-9-]{1,40}$/)
const credit = z.object({ role: line(16), name: line(24) })
const percent = z.number().min(1, '1부터 100까지 적어 주세요.').max(100, '1부터 100까지 적어 주세요.')

export const siteContentSchema = z.object({
  company: z.object({
    name: line(20),
    phone: line(20).regex(/^[0-9-]+$/, '전화번호는 숫자와 -만 쓸 수 있어요.'),
    email: z.union([z.literal(''), z.email('이메일 주소를 확인해 주세요.')]),
    owner: line(20),
    businessNumber: line(20),
    address: line(100),
    /** 비우면 화면에 나오지 않는다. */
    hours: optional(40),
  }),
  /** 옆으로 흐르는 첫 장면. */
  hero: z.object({
    /** 장면 아래에 이름이 나오는 작업. 없으면 회사 이름이 나온다. */
    workId: workId.nullable(),
    /** 첫 장면에 표시할 제작 분야. */
    line: line(80),
    /** 가로가 세로의 세 배 넘는 넓은 사진이면 오래 흐른다. */
    photo: photoSchema,
    photoTall: photoSchema.nullable(),
    /** 장면을 가로질러 가는 것. 배경을 지운 사진. 자리와 크기는 장면 높이의 %. */
    rider: z
      .object({
        image: photoSchema,
        base: percent,
        size: percent,
        baseTall: percent,
        sizeTall: percent,
      })
      .nullable(),
  }),
  process: z.object({
    title: line(40),
    body: line(200),
    steps: z
      .array(
        z.object({
          title: line(16),
          weeks: z.number().min(0.5, '반 주보다 길게 적어 주세요.').max(26, '26주까지 적을 수 있어요.'),
          body: line(160),
          image: photoSchema.nullable(),
          focus,
        }),
      )
      .min(1, '순서를 하나 이상 적어 주세요.')
      .max(8),
    /** 시작 가격. 비우면 화면에 나오지 않는다. */
    prices: z.array(z.object({ title: line(20), price: line(20), period: line(16) })).max(8),
  }),
  about: z.object({
    title: line(60),
    body: line(500),
    photo: photoSchema,
    /** 휴대폰에서 대신 쓰는 세로 사진. 없으면 위의 사진을 그대로 쓴다. */
    photoTall: photoSchema.nullable(),
    /** 만드는 영상의 종류. 작업의 종류와 문의에서 고르는 답으로도 쓴다. */
    kinds: z
      .array(z.object({ title: line(12), body: line(120) }))
      .min(1, '만드는 영상을 하나 이상 적어 주세요.')
      .max(8)
      .refine((list) => unique(list.map(({ title }) => title)), '같은 이름의 종류가 두 번 있어요.'),
    people: z.array(credit).max(20),
  }),
  /** 문의에서 하나만 고르는 답. */
  choices: z.object({ lengths: options, budgets: options, timings: options }),
  contact: z.object({ title: line(30), body: line(80) }),
})
export type SiteContent = z.infer<typeof siteContentSchema>

export const workSchema = z
  .object({
    title: line(24),
    /** 브랜드 필름, 광고 같은 종류. */
    kind: line(12),
    /** 영상의 실제 길이(초). 막대의 길이가 된다. */
    seconds: z
      .number()
      .int()
      .min(1, '영상 길이를 적어 주세요.')
      .max(3600, '한 시간까지 적을 수 있어요.'),
    summary: line(80),
    story: line(600),
    making: line(600),
    /** 만드는 데 걸린 기간. 비우면 나오지 않는다. */
    period: optional(20),
    /** 유튜브, 비메오, mp4 주소. 비우면 장면 사진만 보여 준다. */
    video: optional(500).refine(
      (url) => url === '' || parseVideo(url) !== null,
      '유튜브나 비메오 주소, 또는 mp4로 끝나는 주소를 넣어 주세요.',
    ),
    /** 장면 사진. 첫 장이 대표 사진이다. at 은 그 장면이 나오는 시각(초). */
    cuts: z
      .array(z.object({ at: z.number().int().min(0), label: line(20), image: photoSchema, focus }))
      .min(1, '장면 사진을 한 장은 넣어 주세요.')
      .max(8),
    credits: z.array(credit).max(12),
    /** 실제 고객이 아닌 지어낸 견본이면 화면에 그렇게 적는다. */
    fictional: z.boolean(),
    published: z.boolean(),
  })
  .refine(({ cuts }) => cuts.every(({ at }, i) => i === 0 || at > cuts[i - 1].at), {
    path: ['cuts'],
    message: '장면은 나오는 시각 순서대로 놓아 주세요.',
  })
  .refine(({ cuts, seconds }) => cuts.every(({ at }) => at < seconds), {
    path: ['cuts'],
    message: '장면의 시각이 영상 길이보다 뒤에 있어요.',
  })
export type WorkInput = z.infer<typeof workSchema>
export type WorkView = WorkInput & { id: string }

/** 작업 목록에서 고르는 것. 길이는 초이고 to 가 null 이면 끝까지. */
export const workQuery = z.object({
  page: z.number().int().min(1).max(10000),
  limit: z.number().int().min(1).max(100),
  order: z.enum(['position', 'length']),
  kind: z.string().max(12).nullable(),
  from: z.number().int().min(0),
  to: z.number().int().min(0).nullable(),
})
export type WorkQuery = z.infer<typeof workQuery>
export const anyWork = { kind: null, from: 0, to: null }

export const WORKS_PER_PAGE = 30
/** 홈에 놓는 작업 수. 관리자가 정한 순서의 앞에서부터다. */
export const HOME_WORKS = 7
export const homeWorks: WorkQuery = { page: 1, limit: HOME_WORKS, order: 'position', ...anyWork }

/** 90 → 1:30 */
export const formatLength = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

/** 1:30 → 90, 45 → 45. 읽을 수 없으면 null. */
export function parseLength(text: string) {
  const [, minutes = '0', seconds] = /^(?:(\d{1,2}):)?(\d{1,4})$/.exec(text.trim()) ?? []
  if (seconds === undefined || (text.includes(':') && Number(seconds) > 59)) return null
  return Number(minutes) * 60 + Number(seconds)
}

export const FRAMES = 24
/** 12.5 → 00:00:12:12. 시, 분, 초, 1초를 24로 나눈 장. */
export function formatTimecode(seconds: number) {
  const frames = Math.floor(seconds * FRAMES + 1e-6)
  const at = Math.floor(frames / FRAMES)
  return [Math.floor(at / 3600), Math.floor(at / 60) % 60, at % 60, frames % FRAMES]
    .map((part) => String(part).padStart(2, '0'))
    .join(':')
}

/** 문의에 담을 수 있는 작업 수. */
export const PICK_LIMIT = 7
export const PHOTO_LIMIT = 5
export const uploadType = z.enum(['image/webp', 'image/jpeg', 'image/png'])
export type UploadType = z.infer<typeof uploadType>

/** 숫자만 남기고 전화번호 모양으로 만든다. */
export function formatPhone(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 11)
  const head = digits.startsWith('02') ? 2 : 3
  if (digits.length <= head) return digits
  const middle = digits.length - head > 7 ? 4 : 3
  return [digits.slice(0, head), digits.slice(head, head + middle), digits.slice(head + middle)]
    .filter(Boolean)
    .join('-')
}

const answer = (message: string) => z.string().trim().min(1, message).max(16)
/** 고를 수 있는 답인지는 서버가 저장된 내용과 다시 비교한다. */
export const inquirySchema = z.object({
  /** 마음에 들어 담은 작업. */
  workIds: z.array(workId).max(PICK_LIMIT),
  kinds: z.array(z.string().trim().min(1).max(12)).min(1, '영상 종류를 선택해 주세요.').max(8),
  length: answer('길이를 골라 주세요.'),
  budget: answer('예산을 골라 주세요.'),
  timing: answer('희망 납품 시기를 선택해 주세요.'),
  company: z
    .string()
    .trim()
    .min(1, '회사나 브랜드 이름을 적어 주세요.')
    .max(40, '40자까지 입력할 수 있습니다.'),
  name: z.string().trim().min(1, '이름을 적어 주세요.').max(20, '20자까지 입력할 수 있습니다.'),
  phone: z
    .string()
    .transform(formatPhone)
    .pipe(z.string().regex(/^0\d{1,2}-\d{3,4}-\d{4}$/, '연락받을 번호를 확인해 주세요.')),
  email: z.union([z.literal(''), z.email('이메일 주소를 확인해 주세요.').max(100)]),
  note: optional(1000),
  agreed: z.literal(true, '개인정보 수집 및 이용 동의가 필요합니다.'),
})
export type InquiryInput = z.infer<typeof inquirySchema>
/** 문의에 적어 두는 작업. 나중에 작업을 고치거나 지워도 남는다. */
export type PickedWork = { id: string; title: string; seconds: number }

export const inquiryStatuses = { new: '새 문의', talking: '상담 중', done: '완료' } as const
export type InquiryStatus = keyof typeof inquiryStatuses
