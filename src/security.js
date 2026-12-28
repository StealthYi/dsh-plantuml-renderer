import DOMPurify from 'dompurify'
import { parse, generate, walk } from 'css-tree'
import { MAX_SVG_BYTES, MAX_DIAGRAM_SIDE } from './constants.js'

const SVG_NS = 'http://www.w3.org/2000/svg'

function browserScope(scope) {
  const candidate = scope ?? (typeof window === 'undefined' ? undefined : window)
  return candidate?.document && candidate.DOMParser && candidate.XMLSerializer ? candidate : undefined
}

function isFragment(value) {
  return /^#[^\s\u0000-\u001f\u007f]+$/u.test(String(value ?? '').trim())
}

export function sanitizeCss(source, context = 'stylesheet') {
  let ast
  try { ast = parse(String(source ?? ''), { context, positions: false }) } catch { return '' }
  if (!ast) return ''
  walk(ast, (node, item, list) => {
    if (node.type === 'Atrule') {
      if (/^(?:import|namespace|font-face)$/iu.test(node.name)) list?.remove(item)
      return
    }
    if (node.type === 'Declaration') {
      if (/^(?:behavior|-moz-binding)$/iu.test(node.property)) list?.remove(item)
      else {
        let unsafe = false
        walk(node.value, child => {
          if (child.type === 'Raw') unsafe = true
          if (child.type === 'Url') {
            const value = child.value?.type === 'String' || typeof child.value === 'string'
              ? child.value?.value ?? child.value : ''
            if (!isFragment(value)) unsafe = true
          }
          if (child.type === 'Function' && /(?:^|-)image-set$|^(?:expression|progid)$/iu.test(child.name)) unsafe = true
        })
        if (unsafe) list?.remove(item)
      }
    } else if (node.type === 'Raw') list?.remove(item)
  })
  if (context === 'value') {
    let unsafe = false
    walk(ast, node => {
      if (node.type === 'Raw') unsafe = true
      if (node.type === 'Url') {
        const value = node.value?.type === 'String' || typeof node.value === 'string'
          ? node.value?.value ?? node.value : ''
        if (!isFragment(value)) unsafe = true
      }
      if (node.type === 'Function' && /(?:^|-)image-set$|^(?:expression|progid)$/iu.test(node.name)) unsafe = true
    })
    if (unsafe) return ''
  }
  return generate(ast)
}

export function svgDimensions(root) {
  const viewBox = root.getAttribute('viewBox')?.trim().split(/[\s,]+/u).map(Number)
  const width = Number.parseFloat(root.getAttribute('width') ?? '')
  const height = Number.parseFloat(root.getAttribute('height') ?? '')
  const naturalWidth = viewBox?.length === 4 && viewBox.every(Number.isFinite) && viewBox[2] > 0 ? viewBox[2] : width
  const naturalHeight = viewBox?.length === 4 && viewBox.every(Number.isFinite) && viewBox[3] > 0 ? viewBox[3] : height
  if (!Number.isFinite(naturalWidth) || !Number.isFinite(naturalHeight) || naturalWidth <= 0 || naturalHeight <= 0) return undefined
  return { width: Math.ceil(naturalWidth), height: Math.ceil(naturalHeight) }
}

/** SVG is also displayed as an image, never injected into the Harness DOM. */
export function sanitizePlantUmlSvg(svg, label, windowScope) {
  const scope = browserScope(windowScope)
  if (!scope || typeof svg !== 'string' || !svg.trim() || svg.length > MAX_SVG_BYTES) return undefined
  const parser = new scope.DOMParser()
  const raw = parser.parseFromString(svg.replace(/^\uFEFF/u, ''), 'image/svg+xml')
  if (raw.documentElement.localName !== 'svg' || raw.documentElement.namespaceURI !== SVG_NS || raw.querySelector('parsererror')) return undefined
  const styles = [...raw.querySelectorAll('style')].map(node => sanitizeCss(node.textContent)).filter(Boolean)
  for (const style of raw.querySelectorAll('style')) style.remove()
  for (const metadata of raw.querySelectorAll('metadata')) metadata.remove()
  // PlantUML embeds its source in a processing instruction. Do not include it
  // in downloaded SVGs unless the user explicitly copies the original source.
  const iterator = raw.createNodeIterator(raw, 128)
  const instructions = []
  let node
  while ((node = iterator.nextNode())) if (node.nodeType === 7) instructions.push(node)
  for (const instruction of instructions) instruction.remove()
  const purify = DOMPurify(scope)
  const clean = purify.sanitize(new scope.XMLSerializer().serializeToString(raw.documentElement), {
    USE_PROFILES: { svg: true },
    ADD_TAGS: ['style'],
    FORBID_TAGS: ['script', 'foreignObject', 'image', 'a', 'feImage', 'animate', 'animateMotion', 'animateTransform', 'set', 'metadata'],
    SAFE_FOR_XML: false,
  })
  const parsed = parser.parseFromString(clean, 'image/svg+xml')
  const root = parsed.documentElement
  if (root.localName !== 'svg' || root.namespaceURI !== SVG_NS || parsed.querySelector('parsererror')) return undefined
  for (const style of parsed.querySelectorAll('style')) style.remove()
  for (const css of [...styles].reverse()) {
    const style = parsed.createElementNS(SVG_NS, 'style')
    style.textContent = css
    root.insertBefore(style, root.firstChild)
  }
  for (const element of [root, ...root.querySelectorAll('*')]) {
    for (const attribute of [...element.attributes]) {
      const name = attribute.localName.toLowerCase()
      if (name.startsWith('on')) element.removeAttributeNode(attribute)
      else if (name === 'style') {
        const css = sanitizeCss(attribute.value, 'declarationList')
        if (css) attribute.value = css
        else element.removeAttributeNode(attribute)
      } else if (name === 'href') {
        if (!isFragment(attribute.value)) element.removeAttributeNode(attribute)
      } else if (/^(?:fill|stroke|filter|mask|clip-path|marker-start|marker-mid|marker-end|cursor)$/iu.test(name)) {
        const css = sanitizeCss(attribute.value, 'value')
        if (css) attribute.value = css
        else element.removeAttributeNode(attribute)
      }
    }
  }
  const dimensions = svgDimensions(root)
  if (!dimensions || dimensions.width > MAX_DIAGRAM_SIDE || dimensions.height > MAX_DIAGRAM_SIDE) return undefined
  root.setAttribute('width', String(dimensions.width))
  root.setAttribute('height', String(dimensions.height))
  root.setAttribute('preserveAspectRatio', 'xMidYMid meet')
  root.setAttribute('role', 'img')
  root.setAttribute('aria-label', label)
  root.setAttribute('focusable', 'false')
  root.setAttribute('xmlns', SVG_NS)
  return { svg: new scope.XMLSerializer().serializeToString(root), ...dimensions }
}
