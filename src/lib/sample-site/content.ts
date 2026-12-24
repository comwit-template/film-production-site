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
    line: '브랜드 필름과 광고, 뮤직비디오를 찍습니다.',
    photo: photo('scene-field', [4956, 1120]),
    photoTall: photo('scene-field-tall', [1260, 1680]),
    rider: { image: photo('scene-truck', [814, 424]), base: 71, size: 7.4, baseTall: 74, sizeTall: 5.2 },
  },
  process: {
    title: '첫 전화부터 납품까지 7주쯤 걸립니다.',
    body: '막대 하나가 한 단계이고, 길이는 걸리는 시간입니다. 촬영은 짧고 준비와 편집이 깁니다. 급한 일정은 먼저 말씀해 주시면 줄일 수 있는 단계부터 같이 찾아봅니다.',
    steps: [
      {
        title: '이야기 듣기',
        weeks: 1,
        body: '무엇을 보여 주고 싶은지, 어디에 틀 영상인지 듣습니다. 담아 주신 작업이 있으면 함께 봅니다.',
        image: photo('set-talk', FRAME),
        focus: { x: 4, y: 52 },
      },
      {
        title: '콘티와 견적',
        weeks: 1,
        body: '장면을 그림으로 먼저 보여 드립니다. 길이와 장면 수를 정하고 견적을 드립니다.',
        image: photo('set-script', FRAME),
        focus: { x: 56, y: 40 },
      },
      {
        title: '촬영 준비',
        weeks: 1.5,
        body: '장소를 보러 다니고 배우와 소품, 날씨를 정합니다. 여기서 정한 만큼 촬영이 편해집니다.',
        image: photo('set-scout', FRAME),
        focus: { x: 50, y: 72 },
      },
      {
        title: '촬영',
        weeks: 0.5,
        body: '하루나 이틀 찍습니다. 현장에 오시면 찍은 장면을 바로 보실 수 있습니다.',
        image: photo('set-camera', FRAME),
        focus: { x: 38, y: 40 },
      },
      {
        title: '편집과 소리',
        weeks: 2.5,
        body: '첫 편집본을 보여 드리고 두 번 고칩니다. 색과 음악, 소리는 마지막에 맞춥니다.',
        image: photo('set-edit', FRAME),
        focus: { x: 24, y: 56 },
      },
      {
        title: '납품',
        weeks: 0.5,
        body: '틀 곳에 맞는 크기와 길이로 나눠 드립니다. 가로와 세로를 함께 드립니다.',
        image: photo('set-screen', FRAME),
        focus: { x: 48, y: 44 },
      },
    ],
    prices: [
      { title: '15 – 30초 광고', price: '400만 원부터', period: '4주' },
      { title: '제품 영상', price: '300만 원부터', period: '3주' },
      { title: '브랜드 필름', price: '900만 원부터', period: '7주' },
      { title: '뮤직비디오', price: '800만 원부터', period: '6주' },
      { title: '다큐멘터리', price: '1,200만 원부터', period: '9주' },
    ],
  },
  about: {
    title: '카메라를 천천히 옆으로 움직입니다.',
    body: '급하게 컷을 나누기 전에 한 장면을 먼저 오래 봅니다. 카메라를 천천히 옆으로 움직이면 화면 밖에 있던 것들이 하나씩 들어오고, 그중에 이 영상에서 꼭 보여 줘야 할 것이 있습니다. 슬로우팬은 기획과 촬영, 편집과 소리를 한 팀이 처음부터 끝까지 맡습니다.',
    photo: photo('set-wide', FRAME),
    photoTall: photo('set-wide-tall', TALL),
    kinds: [
      { title: '브랜드 필름', body: '무엇을 파는지보다 어떤 곳인지를 보여 줍니다. 1분에서 2분이 많습니다.' },
      { title: '광고', body: '15초나 30초 안에 한 장면만 남깁니다.' },
      { title: '제품 영상', body: '손에 쥐었을 때의 크기와 재질이 보이게 가까이서 찍습니다.' },
      { title: '뮤직비디오', body: '노래의 빠르기에 맞춰 카메라의 빠르기를 정합니다.' },
      { title: '다큐멘터리', body: '사람을 며칠 따라다니며 기다려서 찍습니다.' },
    ],
    people: [
      { role: '연출', name: '서이든' },
      { role: '촬영', name: '곽민호' },
      { role: '조명', name: '한유림' },
      { role: '편집', name: '도하진' },
      { role: '소리', name: '배선우' },
      { role: '프로듀서', name: '민가온' },
    ],
  },
  choices: {
    lengths: ['15초', '30초', '1분쯤', '2 – 3분', '더 길게', '아직 몰라요'],
    budgets: ['500만 원 아래', '500 – 1,000만 원', '1,000 – 3,000만 원', '3,000만 원 위', '아직 몰라요'],
    timings: ['한 달 안에', '두세 달 안에', '반년 안에', '아직 몰라요'],
  },
  contact: {
    title: '어떤 장면을 떠올리고 계세요?',
    body: '한 장면만 있어도 괜찮아요. 거기서부터 같이 이야기해요.',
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
    summary: '눈밭을 건너 상자 하나를 갖다주는 하루',
    story:
      '눈이 많이 오는 지역에 물건을 갖다주는 배송 회사를 상상했습니다. 빠르다는 말 대신 하루가 얼마나 긴지 보여 주기로 하고, 트럭이 화면을 가로지르는 시간을 그대로 두었습니다.',
    making:
      '첫 장면은 카메라를 길에서 멀리 떨어진 곳에 세우고 천천히 옆으로 돌립니다. 붉은 것은 트럭 하나만 남기고 옷과 상자, 집은 모두 눈과 비슷한 색으로 골랐습니다.',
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
      '느린 노래 한 곡에 맞춰 한 사람이 갯벌을 걷습니다. 가사를 따라가지 않고, 노래가 끝날 때까지 우산이 어디까지 가는지만 봅니다.',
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
      '카메라를 자전거에 싣고 같은 빠르기로 옆에서 따라갑니다. 벽이 길게 이어지는 길을 골라 사람만 또렷하게 남깁니다.',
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
    summary: '열 자리 식탁이 차는 저녁까지의 1분',
    story:
      '식탁이 하나뿐인 작은 식당입니다. 메뉴를 늘어놓지 않고 빈 식탁이 저녁이 되어 가득 차는 모습만 보여 줍니다.',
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
    summary: '물이 끓는 동안의 15초',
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
    making: '사흘 동안 같은 배를 타고 오가며 찍는 계획입니다. 바람 소리가 커서 말은 배가 멈춘 뒤에 따로 담습니다.',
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
    story: '책상 위에 두는 둥근 등입니다. 불을 켜는 순간 하나만 남기고 기능 설명은 모두 뺐습니다.',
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
