import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, stat } from 'node:fs/promises'
import { engineHtml } from '../src/engine-html.js'

const root = new URL('../', import.meta.url)

test('installable manifest, locales and display resources are complete', async () => {
  const manifest = JSON.parse(await readFile(new URL('package.json', root), 'utf8'))
  assert.equal(manifest.engines.dsh, '^0.4.0-alpha.2')
  assert.equal(manifest.dependencies['@plantuml/core'], '1.2026.10')
  assert.match(engineHtml('test-nonce'), /script-src[^;]*'wasm-unsafe-eval'/u)
  assert.match(engineHtml('test-nonce'), /connect-src 'none'/u)
  for (const path of ['index.js', 'client.js', 'cordis.patch.yml', 'icon.svg', 'docs/DETAIL.md', 'licenses/PlantUML-MIT.txt', 'licenses/Graphviz-EPL-1.0.txt', 'THIRD_PARTY_NOTICES.md']) {
    assert.ok((await stat(new URL(path, root))).size > 0, path)
  }
  assert.ok((await stat(new URL('icon.svg', root))).size <= 256 * 1024)
  for (const language of ['zh', 'en']) {
    const dictionary = JSON.parse(await readFile(new URL(`locale/${language}.json`, root), 'utf8'))
    assert.ok(dictionary.meta.title && dictionary.meta.description)
    assert.ok(dictionary.diagram.label && dictionary.workbench.title)
  }
})
