const MAX_SIDE = 8192
const MAX_PIXELS = 16_000_000

export function pngOutputSize(width, height, scale = 2) {
  if (![width, height, scale].every(value => typeof value === 'number' && Number.isFinite(value) && value > 0)) {
    throw new RangeError('PNG dimensions and scale must be positive finite numbers')
  }
  const longest = Math.max(width, height)
  const logArea = Math.log(width / longest) + Math.log(height / longest)
  const pixelLimit = Math.exp((Math.log(MAX_PIXELS) - logArea) / 2)
  const targetLongest = Math.min(longest * scale, MAX_SIDE, pixelLimit)
  if (targetLongest < 1) throw new RangeError('The PNG limits cannot produce a non-empty image')
  const usableScale = scale * (targetLongest / (longest * scale))
  const outputWidth = Math.max(1, Math.floor(width * usableScale))
  const outputHeight = Math.max(1, Math.floor(height * usableScale))
  if (outputWidth < 1 || outputHeight < 1) throw new RangeError('The PNG would be empty')
  return { width: outputWidth, height: outputHeight, scale: Math.min(scale, outputWidth / width, outputHeight / height) }
}

export async function exportSvgPng(svg, width, height, { windowScope = window, scale = 2, background, signal } = {}) {
  const size = pngOutputSize(width, height, scale)
  let parsed
  try { parsed = new windowScope.DOMParser().parseFromString(svg, 'image/svg+xml') } catch (error) { throw new Error('Could not parse the sanitized SVG', { cause: error }) }
  const root = parsed.documentElement
  if (root.localName !== 'svg' || parsed.querySelector('parsererror')) throw new Error('A sanitized SVG is required')
  const drawWidth = width * size.scale
  const drawHeight = height * size.scale
  root.setAttribute('width', String(drawWidth))
  root.setAttribute('height', String(drawHeight))
  if (!root.hasAttribute('viewBox')) root.setAttribute('viewBox', `0 0 ${width} ${height}`)
  const markup = new windowScope.XMLSerializer().serializeToString(root)
  const url = windowScope.URL.createObjectURL(new windowScope.Blob([markup], { type: 'image/svg+xml;charset=utf-8' }))
  const image = new windowScope.Image()
  let canvas
  try {
    await new Promise((resolve, reject) => {
      let done = false
      const finish = error => {
        if (done) return
        done = true
        windowScope.clearTimeout(timer)
        signal?.removeEventListener('abort', abort)
        image.onload = null
        image.onerror = null
        if (error) reject(error)
        else resolve()
      }
      const abort = () => finish(new DOMException('PNG export cancelled', 'AbortError'))
      const timer = windowScope.setTimeout(() => finish(new Error('PNG image loading timed out')), 20_000)
      if (signal?.aborted) { abort(); return }
      signal?.addEventListener('abort', abort, { once: true })
      image.onload = () => finish()
      image.onerror = () => finish(new Error('Could not load the sanitized SVG for PNG export'))
      image.src = url
    })
    canvas = windowScope.document.createElement('canvas')
    canvas.width = size.width
    canvas.height = size.height
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Canvas 2D is unavailable')
    if (background !== undefined) { context.fillStyle = background; context.fillRect(0, 0, size.width, size.height) }
    context.drawImage(image, 0, 0, drawWidth, drawHeight)
    return await new Promise((resolve, reject) => canvas.toBlob(blob => blob?.type === 'image/png'
      ? resolve(blob) : reject(new Error('Canvas could not encode a PNG')), 'image/png'))
  } finally {
    image.onload = null
    image.onerror = null
    image.removeAttribute('src')
    windowScope.URL.revokeObjectURL(url)
    if (canvas) { canvas.width = 0; canvas.height = 0 }
  }
}

export function downloadBlob(blob, filename, windowScope = window) {
  const name = String(filename).replace(/[\u0000-\u001f\u007f<>:"/\\|?*]/gu, '-').replace(/[. ]+$/gu, '') || 'plantuml-diagram.svg'
  const url = windowScope.URL.createObjectURL(blob)
  const link = windowScope.document.createElement('a')
  link.href = url
  link.download = name
  link.hidden = true
  try { link.click() } finally { link.remove(); windowScope.setTimeout(() => windowScope.URL.revokeObjectURL(url), 2000) }
}
