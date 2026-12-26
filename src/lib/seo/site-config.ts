/**
 * Shared site SEO configuration (single source of truth).
 *
 * Changing these values updates global metadata, OG, Twitter, and JSON-LD.
 * Use buildMetadata({ ... }) for individual page overrides.
 */
export const siteConfig = {
  /** Site/service name used by the title template, siteName, and JSON-LD. */
  name: "Slow Pan",
  /** Default title. */
  title: "Slow Pan 슬로우팬 | 영상 프로덕션",
  /** Default description for search results and OG. */
  description: "브랜드 필름과 광고, 뮤직비디오를 제작합니다. 종류와 길이별로 작품을 찾고 제작비와 예상 기간을 확인할 수 있습니다.",
  /** OG image path: public/og.png (recommended: 1200×630). */
  ogImage: "/og.png",
  /** Content language/region (e.g. ko_KR, en_US). */
  locale: "ko_KR",
  /** <html lang> value (e.g. ko, en). */
  lang: "ko",
  /** Twitter handle, including @. Leave empty when unavailable. */
  twitterHandle: "",
} as const;

export type SiteConfig = typeof siteConfig;
