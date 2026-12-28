import test from 'node:test'
import assert from 'node:assert/strict'
import { createRenderQueue } from '../src/render-queue.js'

test('deduplicates a shared render and aborting one caller preserves the other', async () => {
  const queue = createRenderQueue()
  let finish
  let calls = 0
  const work = () => { calls++; return new Promise(resolve => { finish = resolve }) }
  const first = new AbortController()
  const second = new AbortController()
  const a = queue.enqueue('same', work, first.signal)
  const b = queue.enqueue('same', work, second.signal)
  await Promise.resolve()
  first.abort()
  await assert.rejects(a, error => error.name === 'AbortError')
  finish('svg')
  assert.equal(await b, 'svg')
  assert.equal(calls, 1)
  queue.dispose()
})

test('pre-aborted callers do not create or cancel cached work', async () => {
  const queue = createRenderQueue()
  let calls = 0
  const work = () => { calls++; return 'svg' }
  assert.equal(await queue.enqueue('key', work), 'svg')
  const abort = new AbortController()
  abort.abort()
  await assert.rejects(queue.enqueue('key', work, abort.signal), error => error.name === 'AbortError')
  assert.equal(await queue.enqueue('key', work), 'svg')
  assert.equal(calls, 1)
  queue.dispose()
})

test('cancelPending can preserve the active timed-out render', async () => {
  const queue = createRenderQueue()
  let activeSignal
  let rejectActive
  const active = queue.enqueue('active', signal => {
    activeSignal = signal
    return new Promise((_, reject) => { rejectActive = reject })
  })
  let calls = 0
  const queued = queue.enqueue('queued', () => { calls++; return 'never' })
  await Promise.resolve()
  queue.cancelPending(activeSignal)
  rejectActive(new Error('TIMEOUT'))
  await assert.rejects(active, error => error.message === 'TIMEOUT')
  await assert.rejects(queued, error => error.name === 'AbortError')
  assert.equal(calls, 0)
  queue.dispose()
})

test('bounds pending work and disposal cancels requests', async () => {
  const queue = createRenderQueue({ maxCacheEntries: 1, maxPending: 1 })
  const a = queue.enqueue('a', () => new Promise(() => {}))
  const b = queue.enqueue('b', () => 'svg')
  await assert.rejects(b, error => error.code === 'BUSY')
  queue.dispose()
  await assert.rejects(a, error => error.name === 'AbortError')
  await assert.rejects(queue.enqueue('c', () => 'svg'), error => error.code === 'DISPOSED')
})
