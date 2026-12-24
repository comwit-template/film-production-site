import 'server-only'
import type { ImageAsset } from '../../src/lib/image'
import type { SiteContent } from '../../src/lib/site'
import { sampleData } from '../../src/lib/sample-site'
import { siteRepository, workRepository } from '../../src/server/repository'

const { content, works } = sampleData

/** 견본에 들어 있는 모든 사진. */
export function sampleImages(): ImageAsset[] {
  const { hero, process, about } = content
  return [
    hero.photo,
    hero.photoTall,
    hero.rider?.image,
    ...process.steps.map(({ image }) => image),
    about.photo,
    about.photoTall,
    ...works.flatMap(({ cuts }) => cuts.map(({ image }) => image)),
  ].filter((image) => image != null)
}

/** 견본이 쓰는 사진. 키는 `/site/winter-one.webp` 같은 화면 주소, 값은 파일 위치다. */
export const samplePhotos = (): Record<string, string> =>
  Object.fromEntries(sampleImages().map(({ url }) => [url, `public${url}`]))

/**
 * 견본 회사 정보, 화면, 작업을 DB로 옮긴다. 중간에 멈춰도 다시 실행하면 없는 것만 채운다.
 * 관리자가 고친 내용은 덮지 않고, 지운 작업을 되살리지 않는다.
 */
export async function seedSite(photos: Record<string, ImageAsset>) {
  const uploaded = (image: ImageAsset | null) => image && photos[image.url]

  let added = 0
  for (const [index, { id, ...work }] of works.entries()) {
    if (await workRepository.exists(id)) continue
    await workRepository.create(
      { ...work, cuts: work.cuts.map((cut) => ({ ...cut, image: photos[cut.image.url] })) },
      id,
      index,
    )
    added += 1
  }

  const siteKept = (await siteRepository.find()) !== null
  if (!siteKept) {
    const { hero, process, about } = content
    await siteRepository.save({
      ...content,
      hero: {
        ...hero,
        photo: photos[hero.photo.url],
        photoTall: uploaded(hero.photoTall),
        rider: hero.rider && { ...hero.rider, image: photos[hero.rider.image.url] },
      },
      process: {
        ...process,
        steps: process.steps.map((step) => ({ ...step, image: uploaded(step.image) })),
      },
      about: { ...about, photo: photos[about.photo.url], photoTall: uploaded(about.photoTall) },
    } satisfies SiteContent)
  }
  return { added, siteKept }
}
