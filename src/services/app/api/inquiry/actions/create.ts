'use server'

import { z } from 'zod'
import {
  inquirySchema,
  PHOTO_LIMIT,
  uploadType,
  type InquiryInput,
  type UploadType,
} from '@/lib/site'
import { ActionError, createAction } from '@/lib/utils'
import { inquiryRepository, siteRepository, workRepository } from '@/server/repository'
import { inquiryPhotoPath } from '@/server/site'
import { createPresignedUploadUrl } from '@/server/storage'
import type { CreatedInquiry } from '../types'

const HOUR = 60 * 60 * 1000
/** 한 번호로 한 시간에 받을 문의와, 홈페이지 전체가 한 시간에 받을 문의. */
const PER_PHONE = 5
const PER_SITE = 60

async function _create(input: InquiryInput, photoTypes: UploadType[]): Promise<CreatedInquiry> {
  const parsed = inquirySchema.safeParse(input)
  const types = z.array(uploadType).max(PHOTO_LIMIT).safeParse(photoTypes)
  if (!parsed.success || !types.success)
    throw new ActionError('적은 내용을 다시 확인해 주세요.')

  const since = new Date(Date.now() - HOUR)
  const [samePhone, all] = await Promise.all([
    inquiryRepository.countSince(since, parsed.data.phone),
    inquiryRepository.countSince(since),
  ])
  if (samePhone >= PER_PHONE || all >= PER_SITE)
    throw new ActionError('지금은 문의를 더 받을 수 없어요. 전화로 문의해 주세요.')

  // 관리자가 정한 답만 받는다. 답을 고친 사이에 열려 있던 화면이면 다시 고르게 한다.
  const site = await siteRepository.find()
  const { kinds, length, budget, timing, workIds } = parsed.data
  const offered = site?.about.kinds.map(({ title }) => title)
  if (
    !site ||
    !kinds.every((kind) => offered?.includes(kind)) ||
    !site.choices.lengths.includes(length) ||
    !site.choices.budgets.includes(budget) ||
    !site.choices.timings.includes(timing)
  )
    throw new ActionError('고를 수 있는 답이 바뀌었어요. 새로고침하고 다시 골라 주세요.')
  // 담아 둔 사이에 숨기거나 지운 작업은 빼고, 제목과 길이는 지금 것으로 적는다.
  const seen = await Promise.all([...new Set(workIds)].map(workRepository.findById))
  const works = seen
    .filter((work) => work?.published)
    .map((work) => ({ id: work!.id, title: work!.title, seconds: work!.seconds }))

  const id = await inquiryRepository.create(parsed.data, works)
  try {
    const tickets = await Promise.all(
      types.data.map((type) =>
        createPresignedUploadUrl(
          `photo.${{ 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' }[type]}`,
          type,
          inquiryPhotoPath(id),
        ),
      ),
    )
    return {
      id,
      tickets: tickets.map(({ key, url, method, headers }) => ({ key, url, method, headers })),
    }
  } catch (error) {
    // 문의는 이미 저장됐다. 저장소 문제로 문의까지 잃지 않게 사진만 포기한다.
    console.error('[inquiry] photo upload unavailable', error instanceof Error ? error.name : '')
    return { id, tickets: [] }
  }
}

export const create = createAction(_create)
