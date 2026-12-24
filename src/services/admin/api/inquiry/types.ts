import type { ImageAsset } from '@/lib/image'
import type { InquiryStatus, PickedWork } from '@/lib/site'
import type { Pageable, PageRequest } from '@/server/repository/types'

export interface AdminInquiryAPI {
  findAll: (filter: InquiryFilter, pageable: PageRequest) => Promise<InquiryList>
  setStatus: (id: string, status: InquiryStatus) => Promise<void>
  /** 문의와 올린 사진을 완전히 지운다. */
  remove: (id: string) => Promise<void>
}

export type InquiryFilter = { status: InquiryStatus | null }
export type InquiryList = Pageable<InquiryItem> & { counts: Record<InquiryStatus, number> }
export type InquiryItem = {
  id: string
  kinds: string[]
  length: string
  budget: string
  timing: string
  company: string
  name: string
  email: string
  note: string
  /** 담아 보낸 작업. */
  works: PickedWork[]
  phone: string
  photos: ImageAsset[]
  status: InquiryStatus
  /** 3시간 전 */
  createdLabel: string
  /** 2026. 12. 24. 13:05 */
  createdAtLabel: string
}
