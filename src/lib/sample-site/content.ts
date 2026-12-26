import type { ImageAsset } from '@/lib/image'
import type { SiteContent, WorkInput } from '@/lib/site'

/**
 * 견본 내용. 연결하기 전에는 이 파일이 곧 홈페이지이고, `pnpm seed:site` 가 이 내용을 DB로 옮긴다.
 * 회사, 사람, 작업은 모두 지어낸 예시이고 사진은 AI로 만들었다(docs/photos.md).
 */

/** `public/site/` 의 사진. 목록에 쓰는 작은 파일(`-s`)이 함께 있다. */
const photo = (name: string, [width, height]: readonly [number, number]): ImageAsset => ({
  url: `/site/${name}.webp`,
  width,
  height,
  thumb: `/site/${name}-s.webp`,
})
const FRAME = [1672, 941] as const
const TALL = [1086, 1448] as const

export const content: SiteContent = {
  company: {
    name: 'Slow Pan',
    phone: '010-0000-0000',
    email: 'hello@example.com',
    owner: '홍길동',
    businessNumber: '000-00-00000',
    address: '서울특별시 ○○구 ○○로 00, 2층',
    hours: '평일 10:00 – 19:00',
  },
  hero: {
    workId: 'winter-route',
    line: '브랜드 필름 · 광고 · 뮤직비디오 제작',
    photo: photo('scene-field', [4956, 1120]),
    photoTall: photo('scene-field-tall', [1260, 1680]),
    rider: { image: photo('scene-truck', [814, 424]), base: 71, size: 7.4, baseTall: 74, sizeTall: 5.2 },
  },
  process: {
    title: '영상 제작에는 종류에 따라 3~9주가 걸립니다.',
    body: '영상 길이와 장면 수를 정한 뒤 견적을 드립니다. 납품일이 촉박하면 상담 때 일정을 조정할 수 있는지 함께 확인합니다.',
    steps: [
      {
        title: '제작 상담',
        weeks: 1,
        body: '참고 작품을 함께 보며 영상의 목적과 상영 매체, 원하는 분위기를 확인합니다.',
        image: photo('set-talk', FRAME),
        focus: { x: 4, y: 52 },
      },
      {
        title: '콘티와 견적',
        weeks: 1,
        body: '장면별 구도를 콘티로 보여 드리고 영상 길이와 장면 수에 맞춰 견적을 냅니다.',
        image: photo('set-script', FRAME),
        focus: { x: 56, y: 40 },
      },
      {
        title: '촬영 준비',
        weeks: 1.5,
        body: '촬영지를 답사하고 출연진과 소품을 정합니다. 야외 촬영은 날씨도 확인합니다.',
        image: photo('set-scout', FRAME),
        focus: { x: 50, y: 72 },
      },
      {
        title: '촬영',
        weeks: 0.5,
        body: '촬영은 하루나 이틀 걸립니다. 현장에서 촬영분을 바로 확인할 수 있습니다.',
        image: photo('set-camera', FRAME),
        focus: { x: 38, y: 40 },
      },
      {
        title: '편집·음향',
        weeks: 2.5,
        body: '1차 편집본을 검토하신 뒤 두 차례 수정합니다. 마지막으로 색을 보정하고 음악과 음향을 조정합니다.',
        image: photo('set-edit', FRAME),
        focus: { x: 24, y: 56 },
      },
      {
        title: '납품',
        weeks: 0.5,
        body: '상영 매체에 맞춰 해상도와 길이를 조정한 가로형과 세로형 영상을 함께 드립니다.',
        image: photo('set-screen', FRAME),
        focus: { x: 48, y: 44 },
      },
    ],
    prices: [
      { title: '15~30초 광고', price: '400만 원부터', period: '4주' },
      { title: '제품 영상', price: '300만 원부터', period: '3주' },
      { title: '브랜드 필름', price: '900만 원부터', period: '7주' },
      { title: '뮤직비디오', price: '800만 원부터', period: '6주' },
      { title: '다큐멘터리', price: '1,200만 원부터', period: '9주' },
    ],
  },
  about: {
    title: '기획부터 촬영, 편집과 음향까지 한 팀이 맡습니다.',
    body: '슬로우팬은 카메라를 천천히 옆으로 돌려 한 장면을 오래 보여 줍니다. Winter Route에서는 트럭을 멀리서 따라가며 배송 기사가 달리는 거리를 한 장면에 담습니다.',
    photo: photo('set-wide', FRAME),
    photoTall: photo('set-wide-tall', TALL),
    kinds: [
      { title: '브랜드 필름', body: '브랜드가 어떤 일을 하는지 보통 1~2분 분량의 이야기로 풀어냅니다.' },
      { title: '광고', body: '15초 또는 30초 안에 핵심 메시지를 한 장면으로 전달합니다.' },
      { title: '제품 영상', body: '손에 쥐었을 때의 크기와 재질이 보이게 가까이서 찍습니다.' },
      { title: '뮤직비디오', body: '곡의 템포에 맞춰 카메라의 움직임을 설계합니다.' },
      { title: '다큐멘터리', body: '며칠간 인물과 동행하며 일상을 기록합니다.' },
    ],
    people: [],
  },
  choices: {
    lengths: ['15초', '30초', '약 1분', '1분 30초', '2~3분', '3분 초과', '미정'],
    budgets: ['500만 원 미만', '500~1,000만 원', '1,000~3,000만 원', '3,000만 원 초과', '미정'],
    timings: ['한 달 이내', '2~3개월 이내', '6개월 이내', '미정'],
  },
  contact: {
    title: '영상 제작 문의',
    body: '참고 작품과 예산, 희망 납품일을 바탕으로 제작 범위를 상담합니다. 길이와 예산, 일정은 미정으로 남길 수 있습니다.',
  },
}

type Sample = Omit<WorkInput, 'video' | 'cuts' | 'credits' | 'fictional' | 'published'> & {
  id: string
  /** 사진 이름의 앞부분. winter → winter-one, winter-two, winter-three */
  film: string
  /** 장면이 나오는 시각(초), 이름, 막대로 좁게 자를 때 남길 자리(%). */
  scenes: [at: number, label: string, x: number, y: number][]
}

/** 관리자의 순서대로 적는다. id 는 주소가 된다: /works/winter-route */
const samples: Sample[] = [
  {
    id: 'winter-route',
    film: 'winter',
    title: 'Winter Route',
    kind: '브랜드 필름',
    seconds: 90,
    summary: '눈길을 달려 마지막 집까지, 배송 기사의 하루',
    story:
      '배송 회사의 브랜드 필름 기획안입니다. 트럭이 눈길을 지나는 장면을 길게 이어 배송 기사가 상자 하나를 전하기까지 걸리는 시간을 보여 줍니다.',
    making:
      '도로에서 멀리 떨어진 곳에 카메라를 세우고 트럭을 따라 천천히 돌립니다. 옷과 상자, 집은 눈과 비슷한 색으로 맞춰 빨간 트럭을 강조합니다.',
    period: '6주',
    scenes: [
      [0, '눈밭의 길', 51, 48],
      [34, '운전석', 28, 30],
      [66, '마지막 집', 84, 48],
    ],
  },
  {
    id: 'low-tide',
    film: 'tide',
    title: 'Low Tide',
    kind: '뮤직비디오',
    seconds: 180,
    summary: '물이 빠진 갯벌을 끝까지 걷는 3분',
    story:
      '느린 노래 한 곡에 맞춰 한 사람이 갯벌을 걷습니다. 우산을 쓴 인물의 이동 거리로 곡의 흐름을 표현합니다.',
    making:
      '물이 가장 많이 빠지는 이틀을 골라 해 뜰 때와 밤에 나눠 찍는 계획입니다. 바닥에 하늘이 비치는 시간이 짧아서 걷는 길을 전날 미리 재 둡니다.',
    period: '5주',
    scenes: [
      [0, '물 빠진 갯벌', 51, 46],
      [68, '바람', 50, 40],
      [132, '밤', 50, 55],
    ],
  },
  {
    id: 'before-work',
    film: 'runner',
    title: 'Before Work',
    kind: '광고',
    seconds: 30,
    summary: '출근 전에 도시를 한 바퀴 뛰는 사람',
    story:
      '아침에 뛰는 사람을 위한 운동복 광고입니다. 기록이나 땀을 앞세우지 않고, 아무도 없는 도시를 혼자 쓰는 기분을 30초에 담았습니다.',
    making:
      '카메라를 자전거에 싣고 달리는 사람과 나란히 이동합니다. 벽이 길게 이어지는 길을 골라 인물의 움직임을 강조합니다.',
    period: '4주',
    scenes: [
      [0, '긴 벽', 22, 26],
      [12, '물웅덩이', 70, 66],
      [21, '다리 위', 50, 74],
    ],
  },
  {
    id: 'table-for-ten',
    film: 'table',
    title: 'Table for Ten',
    kind: '브랜드 필름',
    seconds: 60,
    summary: '열 사람이 한 식탁에 모이기까지',
    story:
      '식탁이 하나뿐인 작은 식당입니다. 아침에는 비어 있던 열 자리가 저녁에 손님으로 차기까지 식당의 하루를 1분에 담습니다.',
    making:
      '카메라를 한자리에 세워 두고 아침과 저녁을 같은 각도로 찍습니다. 토마토 그릇을 가운데 두어 시간이 달라도 같은 식탁인 것을 알 수 있습니다.',
    period: '6주',
    scenes: [
      [0, '빈 식탁', 50, 42],
      [22, '부엌', 56, 66],
      [41, '열 사람', 50, 42],
    ],
  },
  {
    id: 'first-boil',
    film: 'kettle',
    title: 'First Boil',
    kind: '광고',
    seconds: 15,
    summary: '물 끓는 소리로 기억하는 주전자 광고',
    story: '주전자 하나만 나오는 광고입니다. 말도 음악도 없이 물 끓는 소리만 들립니다.',
    making: '흰 타일 벽 앞에서 김이 가장 잘 보이는 빛을 찾습니다. 물을 따르는 장면은 가까이서 천천히 찍습니다.',
    period: '3주',
    scenes: [
      [0, '김', 49, 86],
      [6, '따르기', 40, 24],
      [10, '창가', 84, 74],
    ],
  },
  {
    id: 'last-boat-home',
    film: 'ferry',
    title: 'Last Boat Home',
    kind: '다큐멘터리',
    seconds: 140,
    summary: '마지막 배를 모는 선장의 겨울',
    story:
      '섬으로 들어가는 마지막 배를 모는 선장을 따라갑니다. 질문은 줄이고, 배를 대고 밧줄을 묶는 손을 오래 봅니다.',
    making: '사흘 동안 같은 배를 타고 오가는 촬영 계획입니다. 바람 소리를 줄이기 위해 인터뷰는 배가 멈춘 뒤 따로 녹음합니다.',
    period: '8주',
    scenes: [
      [0, '새벽 바다', 36, 60],
      [52, '조타실', 72, 42],
      [98, '밧줄', 50, 50],
    ],
  },
  {
    id: 'small-moon',
    film: 'lamp',
    title: 'Small Moon',
    kind: '제품 영상',
    seconds: 20,
    summary: '스위치를 누르면 켜지는 작은 달',
    story: '책상 조명의 밝기와 형태를 스위치를 누르는 순간의 빛 변화로 보여 줍니다.',
    making: '방을 어둡게 하고 등 하나만으로 찍습니다. 붉은 전선이 화면을 가로지르게 놓아 눈이 스위치까지 따라갑니다.',
    period: '3주',
    scenes: [
      [0, '켜기', 66, 76],
      [7, '스위치', 50, 72],
      [13, '위에서', 70, 42],
    ],
  },
]

const names = ['one', 'two', 'three']
export const works: (WorkInput & { id: string })[] = samples.map(({ film, scenes, ...work }) => ({
  ...work,
  video: '',
  cuts: scenes.map(([at, label, x, y], index) => ({
    at,
    label,
    focus: { x, y },
    image: photo(`${film}-${names[index]}`, FRAME),
  })),
  credits: content.about.people.slice(0, 5),
  fictional: true,
  published: true,
}))
