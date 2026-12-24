export type Video = { kind: 'frame' | 'file'; src: string }

/** 영상 주소를 그 자리에서 트는 주소로 바꾼다. 틀 수 없는 주소면 null. start 는 시작할 시각(초). */
export function parseVideo(address: string, start = 0): Video | null {
  let url: URL
  try {
    url = new URL(address)
  } catch {
    return null
  }
  if (url.protocol !== 'https:') return null
  const host = url.hostname.replace(/^(www|m)\./, '')
  const parts = url.pathname.split('/').filter(Boolean)

  if (host === 'youtu.be' || host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const id =
      host === 'youtu.be'
        ? parts[0]
        : (url.searchParams.get('v') ??
          (['embed', 'shorts', 'live'].includes(parts[0]) ? parts[1] : undefined))
    if (!id || !/^[\w-]{6,20}$/.test(id)) return null
    return {
      kind: 'frame',
      src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1&start=${start}`,
    }
  }
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const at = parts.findIndex((part) => /^\d{5,}$/.test(part))
    if (at < 0) return null
    // 비공개 링크는 번호 뒤에 열쇠가 하나 더 붙는다.
    const key = url.searchParams.get('h') ?? (/^[0-9a-f]{6,}$/.test(parts[at + 1] ?? '') ? parts[at + 1] : null)
    return {
      kind: 'frame',
      src: `https://player.vimeo.com/video/${parts[at]}?autoplay=1&dnt=1${key ? `&h=${key}` : ''}#t=${start}s`,
    }
  }
  return /\.(mp4|webm)$/i.test(url.pathname)
    ? { kind: 'file', src: `${url.href.split('#')[0]}#t=${start}` }
    : null
}
