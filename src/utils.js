import { isPlantUmlLanguage } from './constants.js'

export class PlantUmlError extends Error {
  constructor(code, message, options) {
    super(message, options)
    this.name = 'PlantUmlError'
    this.code = code
  }
}

export function stripComments(value) {
  return String(value ?? '').replace(/\r\n?/gu, '\n')
    .replace(/\/'[\s\S]*?'\//gu, '').replace(/^[ \t]*'[^\n]*/gmu, '')
}

export function normalizeSource(value) {
  let text = String(value ?? '').replace(/^\uFEFF/u, '').replace(/\r\n?/gu, '\n').trim()
  const starts = [...stripComments(text).matchAll(/^[ \t]*@start([a-z][a-z0-9_-]*)\b/gimu)]
  if (starts.length === 0) text = `@startuml\n${text}\n@enduml`
  else if (starts.length === 1) {
    const type = starts[0][1].toLowerCase()
    if (!/^[ \t]*@end[a-z0-9_-]+\b/imu.test(stripComments(text))) text += `\n@end${type}`
  }
  return text
}

export function decodeResourceText(value) {
  return String(value ?? '')
    .replace(/<U\+([\da-f]{1,6})>/giu, (_, hex) => {
      const code = parseInt(hex, 16)
      return code <= 0x10ffff ? String.fromCodePoint(code) : ''
    })
    .replace(/&#(x[\da-f]+|\d+);/giu, (_, number) => {
      const code = number[0].toLowerCase() === 'x' ? parseInt(number.slice(1), 16) : Number(number)
      return code <= 0x10ffff ? String.fromCodePoint(code) : ''
    })
}

export function assertPlantUmlSource(value, maxLength = 100_000) {
  const original = String(value ?? '').replace(/\r\n?/gu, '\n').trim()
  if (!original) throw new PlantUmlError('EMPTY_SOURCE', 'PlantUML source is empty')
  if (original.length > maxLength) throw new PlantUmlError('SOURCE_TOO_LARGE', 'PlantUML source is too large')
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(original)) {
    throw new PlantUmlError('UNSAFE_SOURCE', 'Control characters are not allowed in PlantUML source')
  }
  const decoded = decodeResourceText(original)
  const withoutComments = stripComments(decoded)
  const resources = /![ \t]*(?:include(?:url|sub|_many|_once)?\b|import\b|get_json\b)|<\s*img(?:\s|:|\b)|url\s*\(\s*['"]?(?!\s*#)|\b(?:backgroundImage|image-set|expression)\s*[:(]/iu
  if (resources.test(decoded) || resources.test(withoutComments)) {
    throw new PlantUmlError('UNSAFE_SOURCE', 'External resources and file includes are disabled in PlantUML diagrams')
  }
  const text = normalizeSource(original)
  const starts = [...withoutComments.matchAll(/^[ \t]*@start([a-z][a-z0-9_-]*)\b/gimu)]
  if (starts.length > 1) throw new PlantUmlError('ONE_DIAGRAM', 'Only one PlantUML diagram per fence is supported')
  if (starts.length === 1) {
    const type = starts[0][1].toLowerCase()
    const ends = [...withoutComments.matchAll(/^[ \t]*@end([a-z][a-z0-9_-]*)\b/gimu)]
    if (ends.length > 1 || (ends.length === 1 && ends[0][1].toLowerCase() !== type)) {
      throw new PlantUmlError('ONE_DIAGRAM', 'The PlantUML diagram delimiters do not match')
    }
  } else if (/^[ \t]*@end[a-z0-9_-]+\b/imu.test(withoutComments)) {
    throw new PlantUmlError('ONE_DIAGRAM', 'The PlantUML diagram delimiters do not match')
  }
  return text
}

export function friendlyRenderError(error) {
  const text = error instanceof Error ? error.message : String(error ?? '')
  return text.replace(/\u001b\[[0-9;]*m/gu, '').replace(/^Error:\s*/iu, '').trim().slice(0, 1200)
}

export function fitScale(availableWidth, naturalWidth) {
  if (!Number.isFinite(availableWidth) || !Number.isFinite(naturalWidth)) return 1
  return availableWidth <= 0 || naturalWidth <= 0 ? 1 : Math.max(0.001, Math.min(1, availableWidth / naturalWidth))
}

export function clampZoom(value, minimum = 0.1) {
  const number = Number(value)
  return Number.isFinite(number) ? Math.max(minimum, Math.min(4, number)) : 1
}

export function zoomFromWheel(current, deltaY, deltaMode = 0, pageHeight = 600, minimum = 0.1) {
  if (!Number.isFinite(deltaY) || deltaY === 0) return clampZoom(current, minimum)
  const unit = deltaMode === 1 ? 16 : deltaMode === 2 ? pageHeight : 1
  const delta = Math.max(-40, Math.min(40, deltaY * unit))
  return clampZoom(current * Math.exp(-delta * 0.01), minimum)
}

export function flattenDictionary(value, prefix = '', output = {}) {
  for (const [key, entry] of Object.entries(value)) {
    const name = prefix ? `${prefix}.${key}` : key
    if (typeof entry === 'string') output[name] = entry
    else if (entry && typeof entry === 'object' && !Array.isArray(entry)) flattenDictionary(entry, name, output)
  }
  return output
}

export function formatText(text, values = {}) {
  return String(text).replace(/\{(\w+)\}/gu, (match, name) => values[name] === undefined ? match : String(values[name]))
}

export function plantUmlMarkdown(source) {
  const text = String(source ?? '').replace(/\s+$/u, '')
  const runs = text.match(/`+/gu) ?? []
  const fence = '`'.repeat(Math.max(3, ...runs.map(run => run.length + 1)))
  return `${fence}plantuml\n${text}\n${fence}`
}

export function diagramSourceFilename(source) {
  const match = /^[ \t]*title[ \t]+([^\n]+)$/imu.exec(String(source ?? ''))
  const title = match?.[1].replace(/[\u0000-\u001f\u007f<>:"/\\|?*]/gu, '-').trim().slice(0, 64)
  return title ? `${title}.puml` : 'plantuml-diagram.puml'
}

export { isPlantUmlLanguage }
