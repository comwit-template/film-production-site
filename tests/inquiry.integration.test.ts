import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { InquiryInput } from '@/lib/site'
import type { Database } from '@/server/db'
import { openLocalDb } from './local-db'

const context = vi.hoisted(() => ({ db: null as Database | null, admin: false }))
vi.mock('@/server/db', () => ({ getDb: async () => context.db! }))
vi.mock('@/server/auth/admin', () => ({
  requireAdmin: async () => {
    if (!context.admin) throw new Error('관리자 로그인이 필요합니다.')
  },
}))
const storage = vi.hoisted(() => ({
  createPresignedUploadUrl: vi.fn(),
  deleteObject: vi.fn(),
  publicObjectUrl: (key: string) => `https://assets.invalid/${key}`,
}))
vi.mock('@/server/storage', () => storage)

import { inquiryRepository, siteRepository, workRepository } from '@/server/repository'
import { inquiry } from '@/services/app/api/inquiry'
import { inquiry as adminInquiry } from '@/services/admin/api/inquiry'
import { media } from '@/services/admin/api/media'
import { site as adminSite } from '@/services/admin/api/site'
import { work as adminWork } from '@/services/admin/api/work'
import { sampleData } from '@/lib/sample-site'

const { choices, about } = sampleData.content
const input: InquiryInput = {
  workIds: [],
  kinds: about.kinds.slice(0, 2).map(({ title }) => title),
  length: choices.lengths[0],
  budget: choices.budgets[0],
  timing: choices.timings[0],
  company: '미정',
  name: '홍길동',
  phone: '010-0000-0000',
  email: 'hello@example.com',
  note: '',
  agreed: true,
}
const page = { page: 1, limit: 20 }
let close: () => void
beforeEach(async () => {
  const local = await openLocalDb()
  context.db = local.db
  context.admin = true
  close = local.close
  await siteRepository.save(sampleData.content)
  storage.deleteObject.mockResolvedValue(undefined)
  storage.createPresignedUploadUrl.mockImplementation(
    async (name: string, _type: string, path: string) => ({
      key: `${path}/${crypto.randomUUID()}.${name.split('.')[1]}`,
      url: 'https://upload.invalid',
      method: 'PUT',
      headers: {},
      publicUrl: null,
    }),
  )
})
afterEach(() => close())

it('문의가 사진과 함께 관리자에 들어오고, 상태를 바꾸고, 지우면 사진까지 사라진다', async () => {
  const { id, tickets } = await inquiry.create(input, ['image/webp', 'image/jpeg'])
  expect(tickets).toHaveLength(2)
  await inquiry.attachPhotos(id, [{ key: tickets[0].key, width: 800, height: 600 }])

  const listed = await adminInquiry.findAll({ status: null }, page)
  expect(listed.counts).toEqual({ new: 1, talking: 0, done: 0 })
  expect(listed.items[0]).toMatchObject({
    id,
    phone: '010-0000-0000',
    kinds: input.kinds,
    length: input.length,
    email: 'hello@example.com',
    status: 'new',
    photos: [{ url: `https://assets.invalid/${tickets[0].key}`, width: 800, height: 600 }],
  })

  await adminInquiry.setStatus(id, 'talking')
  expect((await adminInquiry.findAll({ status: 'new' }, page)).total).toBe(0)
  expect((await adminInquiry.findAll({ status: 'talking' }, page)).total).toBe(1)

  await adminInquiry.remove(id)
  expect(storage.deleteObject).toHaveBeenCalledWith(tickets[0].key)
  expect(await inquiryRepository.findById(id)).toBeNull()
})

it('저장소가 멈춰도 문의는 남는다', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  storage.createPresignedUploadUrl.mockRejectedValue(new Error('down'))
  const { id, tickets } = await inquiry.create(input, ['image/webp'])
  expect(tickets).toEqual([])
  expect(await inquiryRepository.findById(id)).not.toBeNull()
})

it('동의가 없거나 빈칸이 있으면 받지 않는다', async () => {
  for (const wrong of [
    { agreed: false },
    { phone: '123' },
    { kinds: [] },
    { length: '' },
    { workIds: Array(8).fill('winter-route') },
    { budget: '' },
    { timing: '' },
    { company: '' },
    { name: '' },
    { email: 'hello' },
    { note: '가'.repeat(1001) },
  ])
    await expect(
      inquiry.create({ ...input, ...wrong } as InquiryInput, []),
    ).rejects.toThrow('다시 확인')
  await expect(inquiry.create(input, Array(6).fill('image/webp'))).rejects.toThrow('다시 확인')
  expect((await adminInquiry.findAll({ status: null }, page)).total).toBe(0)
})

it('관리자에서 답을 고치면 고친 답만 받고, 이미 받은 문의는 그대로 둔다', async () => {
  await inquiry.create(input, [])
  await adminSite.save({
    ...sampleData.content,
    about: { ...about, kinds: [{ title: '공연 실황', body: '무대를 처음부터 끝까지 찍습니다.' }] },
    choices: { lengths: ['한 시간'], budgets: ['정하는 중'], timings: ['내년 봄'] },
  })
  const changed = {
    kinds: ['공연 실황'],
    length: '한 시간',
    budget: '정하는 중',
    timing: '내년 봄',
  }
  for (const old of [
    { kinds: input.kinds },
    { length: input.length },
    { budget: input.budget },
    { timing: input.timing },
  ])
    await expect(inquiry.create({ ...input, ...changed, ...old }, [])).rejects.toThrow('선택 항목이 바뀌었습니다.')
  await inquiry.create({ ...input, ...changed, company: '새 문의' }, [])
  const { items } = await adminInquiry.findAll({ status: null }, page)
  expect(items).toHaveLength(2)
  expect(items.find((item) => item.company === '새 문의')).toMatchObject(changed)
  expect(items.find((item) => item.company === '미정')).toMatchObject({
    kinds: input.kinds,
    length: input.length,
    budget: input.budget,
    timing: input.timing,
  })
})

it('담아 보낸 작업의 제목과 길이가 남고, 숨긴 작업은 붙지 않는다', async () => {
  const [first, second] = sampleData.works
  for (const { id, ...work } of [first, second]) await workRepository.create(work, id)
  // 담은 순서를 지키고, 두 번 담긴 것과 없는 작업은 뺀다.
  await inquiry.create({ ...input, workIds: [second.id, first.id, second.id, 'gone'] }, [])
  const { id, ...work } = first
  await workRepository.update(id, { ...work, title: '바뀐 제목', published: false })
  await inquiry.create({ ...input, workIds: [id], note: '숨긴 뒤' }, [])
  const { items } = await adminInquiry.findAll({ status: null }, page)
  expect(items.find((item) => item.note === '')!.works).toEqual(
    [second, first].map(({ id, title, seconds }) => ({ id, title, seconds })),
  )
  expect(items.find((item) => item.note === '숨긴 뒤')!.works).toEqual([])
})

it('한 번호로 이어서 보내는 장난 문의를 막는다', async () => {
  for (let i = 0; i < 5; i++) await inquiry.create(input, [])
  await expect(inquiry.create(input, [])).rejects.toThrow('전화로')
  await inquiry.create({ ...input, phone: '010-0000-0001' }, [])
})

it('남의 문의에 사진을 붙이거나 두 번 붙일 수 없다', async () => {
  const mine = await inquiry.create(input, ['image/webp'])
  const other = await inquiry.create(input, ['image/webp'])
  const photo = (key: string) => [{ key, width: 10, height: 10 }]
  await expect(inquiry.attachPhotos(mine.id, photo(other.tickets[0].key))).rejects.toThrow()
  await expect(inquiry.attachPhotos(mine.id, photo('site/logo.webp'))).rejects.toThrow()
  await inquiry.attachPhotos(mine.id, photo(mine.tickets[0].key))
  await expect(inquiry.attachPhotos(mine.id, photo(mine.tickets[0].key))).rejects.toThrow()
})

it('로그인하지 않으면 관리자 API가 모두 막힌다', async () => {
  const { id } = await inquiry.create(input, [])
  context.admin = false
  const { id: workId, ...workInput } = sampleData.works[0]
  for (const call of [
    () => adminInquiry.findAll({ status: null }, page),
    () => adminInquiry.setStatus(id, 'done'),
    () => adminInquiry.remove(id),
    () => adminWork.findAll(page),
    () => adminWork.find(workId),
    () => adminWork.save(null, workInput),
    () => adminWork.move(workId, 'up'),
    () => adminWork.remove(workId),
    () => adminSite.find(),
    () => adminSite.save(sampleData.content),
    () => media.prepare('image/webp'),
  ])
    await expect(call()).rejects.toThrow('관리자 로그인')
  expect((await inquiryRepository.findById(id))!.status).toBe('new')
})
