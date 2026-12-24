import type { ImageAsset } from '@/lib/image'

export type MediaState = { uploading: number }
export type MediaActions = {
  /** 사진을 줄여 올리고 저장할 값을 돌려준다. 실패하면 이유를 알리고 null. alpha 면 비치는 자리를 남긴다. */
  upload(file: File, alpha?: boolean): Promise<ImageAsset | null>
}
