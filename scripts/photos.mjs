// 원본 사진을 홈페이지에 쓰는 크기로 만든다: 본 사진(원래 비율 그대로)과 목록용 작은 사진(폭 720, `-s`).
//   node scripts/photos.mjs <원본 폴더>     원본 폴더: {작업}/{one,two,three}.png, set/{wide,wide-tall,camera,script,edit}.png
// scene 폴더는 첫 화면이다. left 와 right 를 이어 넓은 장면 한 장을 만들고, 지나가는 것(truck)은 흰 배경을 지운다.
import { existsSync, mkdirSync, readdirSync } from 'node:fs'
import { join, parse } from 'node:path'
import sharp from 'sharp'

const [source] = process.argv.slice(2)
if (!source) throw new Error('사용법: node scripts/photos.mjs <원본 폴더>')
mkdirSync('public/site', { recursive: true })

const raw = async (photo) => {
  const { data, info } = await photo.toColourspace('srgb').raw().toBuffer({ resolveWithObject: true })
  return { data, width: info.width, height: info.height, channels: info.channels }
}

/** 두 장의 겹치는 자리를 부드럽게 섞어 한 장으로 잇는다. 오른쪽 장의 밝기를 줄마다 왼쪽 장에 맞춘다. */
async function join2(left, right) {
  const [a, b] = await Promise.all([left, right].map((file) => raw(sharp(file).removeAlpha())))
  if (a.height !== b.height) throw new Error('두 장의 높이가 같아야 합니다.')
  const height = a.height
  const seam = Math.round(a.width * 0.1)
  const width = a.width + b.width - seam
  const out = Buffer.alloc(width * height * 3)
  /** 이음매 근처의 줄마다 두 장의 차이. 위아래로 넓게 평균을 내 줄무늬가 생기지 않게 한다. */
  const gap = Array.from({ length: height }, (_, y) =>
    [0, 1, 2].map((c) => {
      let sum = 0
      for (let x = 0; x < seam; x++)
        sum += a.data[(y * a.width + a.width - seam + x) * 3 + c] - b.data[(y * b.width + x) * 3 + c]
      return sum / seam
    }),
  )
  const smooth = gap.map((_, y) => {
    const near = gap.slice(Math.max(0, y - 40), y + 41)
    return [0, 1, 2].map((c) => near.reduce((sum, row) => sum + row[c], 0) / near.length)
  })
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const bx = x - (a.width - seam)
      const t = Math.min(1, Math.max(0, bx / seam))
      const mix = t * t * (3 - 2 * t)
      // 밝기 맞춤은 이음매에서 멀어질수록 풀린다.
      const fix = Math.max(0, 1 - Math.max(0, bx) / (b.width * 0.8))
      for (let c = 0; c < 3; c++) {
        const l = x < a.width ? a.data[(y * a.width + x) * 3 + c] : 0
        const r = bx >= 0 ? b.data[(y * b.width + bx) * 3 + c] + smooth[y][c] * fix : 0
        out[(y * width + x) * 3 + c] = Math.min(255, Math.max(0, Math.round(l * (1 - mix) + r * mix)))
      }
    }
  return sharp(out, { raw: { width, height, channels: 3 } })
}

/** 넓은 하늘과 눈밭이 얼룩덜룩하게 압축되지 않도록 필름 알갱이를 옅게 섞는다. */
async function grain(photo, amount) {
  const big = await raw(photo.removeAlpha())
  for (let i = 0; i < big.width * big.height; i++) {
    const speck = (Math.random() + Math.random() - 1) * amount
    for (let c = 0; c < 3; c++) {
      const at = i * big.channels + c
      big.data[at] = Math.min(255, Math.max(0, big.data[at] + speck))
    }
  }
  return sharp(big.data, { raw: { width: big.width, height: big.height, channels: big.channels } })
}

/** 화면 높이를 다 채우는 첫 장면. 키우면서 조금만 또렷하게 한다. */
const film = async (photo, height, file) =>
  save(await grain(photo.resize({ height, kernel: 'lanczos3' }).sharpen({ sigma: 0.8, m1: 0, m2: 0.7 }), 4), file, 90)

/** 가장자리에서 이어진 흰 바탕만 지운다. 바닥 그림자는 비치는 검정으로 남긴다. */
async function cutout(photo, file) {
  const { data, width, height } = await raw(photo.resize({ width: 900 }).removeAlpha())
  const ground = new Uint8Array(width * height)
  const plain = (i) => {
    const [r, g, b] = data.subarray(i * 3, i * 3 + 3)
    return Math.min(r, g, b) > 168 && Math.max(r, g, b) - Math.min(r, g, b) < 14
  }
  const queue = []
  const visit = (x, y) => {
    const i = y * width + x
    if (x < 0 || y < 0 || x >= width || y >= height || ground[i] || !plain(i)) return
    ground[i] = 1
    queue.push([x, y])
  }
  for (let x = 0; x < width; x++) visit(x, 0), visit(x, height - 1)
  for (let y = 0; y < height; y++) visit(0, y), visit(width - 1, y)
  while (queue.length) {
    const [x, y] = queue.pop()
    visit(x + 1, y), visit(x - 1, y), visit(x, y + 1), visit(x, y - 1)
  }
  const out = Buffer.alloc(width * height * 4)
  for (let i = 0; i < width * height; i++) {
    const light = (data[i * 3] + data[i * 3 + 1] + data[i * 3 + 2]) / 3
    if (ground[i]) out[i * 4 + 3] = Math.max(0, Math.round((246 - light) * 0.9))
    else {
      // 흐린 하늘 아래 먼 곳의 색으로 조금 누른다.
      for (let c = 0; c < 3; c++) {
        const calm = data[i * 3 + c] * 0.84 + light * 0.16
        out[i * 4 + c] = Math.round(calm * 0.88 + [205, 210, 218][c] * 0.12)
      }
      out[i * 4 + 3] = 255
    }
  }
  const image = sharp(out, { raw: { width, height, channels: 4 } })
  await save(sharp(await image.png().toBuffer()).trim({ threshold: 4 }), file, 86)
}

async function save(photo, file, quality = 90) {
  const buffer = await photo.png().toBuffer()
  const large = await sharp(buffer).webp({ quality, smartSubsample: true }).toFile(`public/site/${file}.webp`)
  await sharp(buffer).resize(720, null, { withoutEnlargement: true }).webp({ quality: 78 }).toFile(`public/site/${file}-s.webp`)
  console.log(file, `${large.width}x${large.height}`, `${Math.round(large.size / 1024)}KB`)
}

const scene = (name) => join(source, 'scene', `${name}.png`)
if (existsSync(scene('left'))) {
  await film(await join2(scene('left'), scene('right')), 1120, 'scene-field')
  await film(sharp(scene('tall')).removeAlpha(), 1680, 'scene-field-tall')
  await cutout(sharp(scene('truck')), 'scene-truck')
}
const folders = readdirSync(source, { withFileTypes: true }).filter((entry) => entry.isDirectory() && entry.name !== 'scene')
for (const { name: folder } of folders)
  for (const file of readdirSync(join(source, folder)).filter((file) => /\.(png|jpe?g|webp)$/.test(file))) {
    const { name } = parse(file)
    if (/^ref\d/.test(name)) continue
    await save(await grain(sharp(join(source, folder, file)).rotate(), 4), `${folder}-${name}`)
  }
