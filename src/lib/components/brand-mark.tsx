/** 아주 넓은 화면과 그 안의 점 하나. 선은 글자색을 따른다. 탭 아이콘과 공유 이미지도 이 모양을 쓴다. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 24" aria-hidden="true" className={className}>
      <path fill="currentColor" d="M0 0h64v24H0zM3 3v18h58V3z" fillRule="evenodd" />
      <circle cx="21" cy="14.5" r="3.6" fill="var(--dot, #cf231c)" />
    </svg>
  )
}
