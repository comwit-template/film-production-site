import { fn } from 'storybook/test'
import { sampleData } from '../../../src/lib/sample-site'
import type { InquiryStatus, WorkView } from '../../../src/lib/site'
import type { AdminInquiryAPI, InquiryItem } from '../../../src/services/admin/api/inquiry'

const { choices, about } = sampleData.content
const [first, second, third, fourth] = sampleData.works
const seen = ({ id, title, seconds }: WorkView) => ({ id, title, seconds })
/** 스토리에서 여는 첫 문의. */
export const FIRST_COMPANY = '소금집 준비 중'

// 연락처와 회사 이름은 모두 지어낸 자리표시다.
const row = (
  id: string,
  status: InquiryStatus,
  [company, name]: [string, string],
  [kinds, length, budget, timing]: [number[], number, number, number],
  [createdLabel, createdAtLabel]: [string, string],
  more: Partial<InquiryItem> = {},
): InquiryItem => ({
  id, status, company, name, createdLabel, createdAtLabel,
  kinds: kinds.map((at) => (about.kinds[at] ?? about.kinds[0]).title),
  length: choices.lengths[length] ?? choices.lengths[0],
  budget: choices.budgets[budget] ?? choices.budgets[0],
  timing: choices.timings[timing] ?? choices.timings[0],
  phone: '010-0000-0000', email: 'name@example.com', note: '', works: [], photos: [], ...more,
})
const samples = (): InquiryItem[] => [
  row('1', 'new', [FIRST_COMPANY, '김하늘'], [[0, 1], 2, 2, 1], ['12분 전', '2026. 12. 24. 10:18'], {
    works: [first, third].map(seen),
    photos: first.cuts.slice(1, 3).map((cut) => cut.image),
    note: '구운 소금을 파는 작은 가게를 준비하고 있어요. 소금을 굽는 새벽을 길게 보여 주는 영상이면 좋겠어요.',
  }),
  row('2', 'new', ['미정', '이도윤'], [[1], 1, 4, 3], ['2시간 전', '2026. 12. 24. 08:31'], { email: '' }),
  row('3', 'new', ['들판식당', '박서진'], [[2, 1], 0, 1, 0], ['어제', '2026. 12. 23. 19:02'], { works: [second].map(seen) }),
  row('4', 'talking', ['모서리책방', '최유나'], [[0], 3, 2, 1], ['어제', '2026. 12. 23. 11:40'], {
    works: [third, second, fourth].map(seen),
    photos: third.cuts.slice(0, 1).map((cut) => cut.image),
  }),
  row('5', 'talking', ['고요한방', '정민재'], [[3], 3, 3, 2], ['3일 전', '2026. 12. 21. 15:27'], { works: [fourth].map(seen) }),
  row('6', 'done', ['오후공방', '강예린'], [[1], 0, 0, 0], ['1주 전', '2026. 12. 16. 14:05']),
  row('7', 'done', ['바람자전거', '윤태호'], [[0, 4], 4, 2, 1], ['2주 전', '2026. 12. 9. 09:52']),
]
let rows = samples()

export const inquiry = {
  findAll: fn<AdminInquiryAPI['findAll']>(),
  setStatus: fn<AdminInquiryAPI['setStatus']>(),
  remove: fn<AdminInquiryAPI['remove']>(),
} satisfies AdminInquiryAPI

export function resetInquiries(initial = samples()) {
  rows = initial
  const count = (status: InquiryStatus) => rows.filter((item) => item.status === status).length
  inquiry.findAll.mockReset().mockImplementation(async ({ status }, { page, limit }) => {
    const items = rows.filter((item) => !status || item.status === status)
    return {
      items: structuredClone(items), total: items.length, page, limit,
      totalPages: Math.ceil(items.length / limit),
      counts: { new: count('new'), talking: count('talking'), done: count('done') },
    }
  })
  inquiry.setStatus.mockReset().mockImplementation(async (id, status) => {
    rows = rows.map((item) => (item.id === id ? { ...item, status } : item))
  })
  inquiry.remove.mockReset().mockImplementation(async (id) => {
    rows = rows.filter((item) => item.id !== id)
  })
}
