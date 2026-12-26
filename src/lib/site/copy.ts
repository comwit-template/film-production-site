/**
 * 업종마다 달라지는 낱말. 다른 업종으로 만들 때 이 파일과 `src/lib/sample-site/content.ts` 를 바꾼다.
 * 회사 정보, 작업, 문의에서 고르는 답처럼 관리자에서 고치는 내용은 여기에 두지 않는다.
 */
export const siteCopy = {
  /** 휴대폰 아래 메뉴처럼 좁은 자리에 쓰는 이름. */
  nav: { works: '작품', process: '제작비·절차', about: '소개', contact: '제작 문의' },
  label: { works: '작품', process: '제작비·절차', about: '소개', contact: '영상 제작 문의' },
  work: {
    all: '전체',
    pick: '담기',
    picked: '빼기',
    story: '기획 의도',
    making: '연출 방식',
    /** 지어낸 견본 작업에 붙는 말. 관리자에서 작업마다 끈다. */
    fictional: '기획안',
  },
  form: {
    works: { label: '담은 작품', hint: '원하는 분위기와 비슷한 작품을 골라 문의에 담을 수 있습니다.' },
    kinds: { label: '영상 종류', name: '영상 종류', hint: '복수 선택 가능' },
    length: { label: '희망 영상 길이', name: '영상 길이' },
    budget: { label: '제작 예산', name: '예산' },
    timing: { label: '희망 납품 시기', name: '납품 시기' },
    company: { label: '회사나 브랜드 이름', placeholder: '아직 없으면 “미정”이라고 적어 주세요' },
    name: { label: '이름' },
    phone: { label: '연락처', placeholder: '010-0000-0000' },
    email: { label: '이메일 (선택)', placeholder: 'name@example.com' },
    note: {
      label: '제작 요청 사항 (선택)',
      placeholder: '영상의 용도, 공개할 채널, 꼭 필요한 장면이나 납품일',
    },
    photos: { label: '참고 사진 (선택)', name: '사진', hint: '최대 5장' },
    submit: '문의 보내기',
  },
  /** 개인정보 동의 문구. 실제로 쓰기 전에 회사의 보관 기간에 맞게 고친다. */
  consent: {
    label: '개인정보 수집과 이용에 동의합니다',
    rows: [
      ['수집 항목', '이름, 연락처, 이메일, 회사 이름, 적어 주신 글과 사진'],
      ['이용 목적', '영상 제작 상담 및 답변'],
      ['보관 기간', '상담을 마친 뒤 1년까지'],
    ],
    note: '동의를 거부할 수 있습니다. 동의하지 않으면 전화로 문의할 수 있습니다.',
  },
} as const
