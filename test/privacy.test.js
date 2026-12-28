import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'

const root = new URL('../', import.meta.url)
const localDirectory = /(?i:[\w]:[\\/]+Users[\\/]+)|(?<![A-Za-z0-9])\/(?:Users|home)\/|(?i:AppData[\\/]+)/u

async function sourceFiles(directory) {
  const files = []
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = new URL(entry.name + (entry.isDirectory() ? '/' : ''), directory)
    if (entry.isDirectory()) files.push(...await sourceFiles(path))
    else if (/\.(?:js|mjs|json|yml|svg)$/u.test(entry.name)) files.push(path)
  }
  return files
}

test('published documentation has no personal paths or email addresses', async () => {
  const documents = ['README.md', 'ACCEPTANCE.md', 'RELEASE_NOTES_1.0.0-beta.1.md', 'THIRD_PARTY_NOTICES.md', 'docs/DETAIL.md', 'examples/render-demo.md']
  for (const path of documents) {
    const content = await readFile(new URL(path, root), 'utf8')
    assert.doesNotMatch(content, localDirectory, path)
    assert.doesNotMatch(content, /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/u, path)
  }
})

test('plugin source has no embedded local user directories', async () => {
  for (const path of await sourceFiles(new URL('src/', root))) {
    assert.doesNotMatch(await readFile(path, 'utf8'), localDirectory, path.pathname)
  }
  const buildSource = await readFile(new URL('scripts/build.mjs', root), 'utf8')
  assert.doesNotMatch(buildSource, localDirectory)
})
