import test from 'node:test'
import assert from 'node:assert/strict'
import { assertPlantUmlSource, normalizeSource, plantUmlMarkdown, isPlantUmlLanguage, fitScale, clampZoom, formatText } from '../src/utils.js'
import { languageWord } from '../src/constants.js'
import { pngOutputSize } from '../src/export.js'
import { nextMarkdownComponent, hasPlantUmlFence } from '../src/markdown-utils.js'
import { BUILTIN_MARKDOWN_KEY } from '../src/constants.js'

test('recognizes only explicit PlantUML fence languages', () => {
  assert.equal(languageWord(' PlantUML title=x '), 'plantuml')
  for (const language of ['plantuml', 'puml', 'uml']) assert.equal(isPlantUmlLanguage(language), true)
  for (const language of ['mermaid', 'javascript', 'plain text']) assert.equal(isPlantUmlLanguage(language), false)
})

test('normalizes CRLF, omitted delimiters and one missing end delimiter', () => {
  assert.equal(normalizeSource('Alice -> Bob'), '@startuml\nAlice -> Bob\n@enduml')
  assert.equal(normalizeSource('@startuml\r\nAlice -> Bob'), '@startuml\nAlice -> Bob\n@enduml')
  assert.equal(normalizeSource('@startgantt\nTask lasts 2 days\n@endgantt'), '@startgantt\nTask lasts 2 days\n@endgantt')
})

test('comments cannot impersonate real PlantUML delimiters', () => {
  const source = "/'\n@startuml\n'/\nAlice -> Bob"
  assert.equal(assertPlantUmlSource(source), `@startuml\n${source}\n@enduml`)
  assert.doesNotThrow(() => assertPlantUmlSource("' @startuml\nAlice -> Bob"))
  const commentedEnd = "@startuml\nAlice -> Bob\n/'\n@enduml\n'/"
  assert.equal(assertPlantUmlSource(commentedEnd), `${commentedEnd}\n@enduml`)
})

test('rejects empty, oversized, external and ambiguous source', () => {
  for (const source of ['', '  ', '\0Alice', '!include file.puml', '!includeurl https://example.com', '!include <C4/C4_Context>', '<img:https://example.com/a.png>', 'skinparam backgroundColor url(https://example.com)', '@startuml\nA -> B\n@enduml\n@startuml\nC -> D\n@enduml']) {
    assert.throws(() => assertPlantUmlSource(source))
  }
  assert.throws(() => assertPlantUmlSource('A'.repeat(101), 100))
  assert.throws(() => assertPlantUmlSource('A'.repeat(101), 100), error => error.code === 'SOURCE_TOO_LARGE')
  assert.doesNotThrow(() => assertPlantUmlSource('Alice -> Bob : https://example.com\n'))
})

test('copies Markdown safely and preserves source', () => {
  assert.equal(plantUmlMarkdown('A -> B'), '```plantuml\nA -> B\n```')
  assert.equal(plantUmlMarkdown('A ``` B'), '````plantuml\nA ``` B\n````')
  assert.equal(formatText('{passed} / {total}', { passed: 3, total: 4 }), '3 / 4')
})

test('zoom and PNG output are bounded', () => {
  assert.equal(fitScale(300, 600), 0.5)
  assert.equal(fitScale(900, 600), 1)
  assert.equal(clampZoom(9), 4)
  assert.equal(clampZoom(-1), 0.1)
  for (const [width, height] of [[1000, 200], [10_000, 10], [8192, 8192], [1, 100_000]]) {
    const output = pngOutputSize(width, height)
    assert.ok(output.width <= 8192 && output.height <= 8192)
    assert.ok(output.width * output.height <= 16_000_000)
  }
})

test('Markdown chooses Mermaid before the builtin base, never itself', () => {
  const plant = () => null
  const mermaid = () => null
  const base = () => null
  const other = () => null
  const entries = [
    { options: { key: BUILTIN_MARKDOWN_KEY, priority: -3 }, component: other },
    { options: { key: BUILTIN_MARKDOWN_KEY, priority: -2 }, component: plant },
    { options: { key: BUILTIN_MARKDOWN_KEY, priority: -1 }, component: mermaid },
    { options: { key: BUILTIN_MARKDOWN_KEY, priority: 0 }, component: base },
  ]
  assert.equal(nextMarkdownComponent(entries, plant), mermaid)
  assert.equal(nextMarkdownComponent(entries.slice(0, 2).concat(entries[3]), plant), base)
  assert.equal(hasPlantUmlFence('> ```plantuml\n> A -> B\n> ```'), true)
})
