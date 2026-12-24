'use client'

import type { ImageAsset } from '@/lib/image'

/** 큰 자리의 사진. 휴대폰에서는 따로 만든 세로 사진을 쓴다. 자르지 않고 원래 비율로 보여 준다. */
export function Cover({
  image,
  tall,
  alt,
  sizes = '100vw',
  first = false,
}: {
  image: ImageAsset
  tall: ImageAsset | null
  alt: string
  sizes?: string
  /** 첫 화면에 바로 보이는 사진. */
  first?: boolean
}) {
  const phone = tall ?? image
  const set = ({ thumb, url, width }: ImageAsset) =>
    thumb ? `${thumb} ${Math.min(720, width)}w, ${url} ${width}w` : `${url} ${width}w`
  return (
    <picture>
      <source
        media="(max-width: 800px) and (orientation: portrait)"
        srcSet={set(phone)}
        sizes="100vw"
        width={phone.width}
        height={phone.height}
      />
      <img
        src={image.url}
        srcSet={set(image)}
        sizes={sizes}
        width={image.width}
        height={image.height}
        alt={alt}
        loading={first ? 'eager' : 'lazy'}
        fetchPriority={first ? 'high' : undefined}
      />
    </picture>
  )
}
