import test from 'node:test'
import assert from 'node:assert/strict'
import { sanitizeCss } from '../src/security.js'
import { assertPlantUmlSource } from '../src/utils.js'

test('removes external CSS resources while preserving safe declarations', () => {
  const css = sanitizeCss('rect { fill: url(https://example.com/a.png); stroke: #123456; }')
  assert.doesNotMatch(css, /https?:|example\.com|url\(/u)
  assert.match(css, /stroke:\s*#123456/u)
})

test('blocks import and executable CSS expressions', () => {
  const css = sanitizeCss('@import "https://example.com/a.css"; text { font-size: 14px; width: expression(alert(1)); }')
  assert.doesNotMatch(css, /@import|expression|https?:/u)
  assert.match(css, /font-size:\s*14px/u)
})

test('preserves local SVG fragments and rejects obfuscated resource directives', () => {
  assert.match(sanitizeCss('rect { fill: url(#gradient); }'), /url\(#gradient\)/u)
  assert.throws(() => assertPlantUmlSource('!<U+0069>nclude file.puml'), error => error.code === 'UNSAFE_SOURCE')
})
