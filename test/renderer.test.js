import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { createPlantUmlEngine, RENDERER_NAMESPACE } from '../src/renderer.js'
import { RENDER_TIMEOUT_MS } from '../src/constants.js'

const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100"><text>PlantUML</text></svg>'
const cleaned = { svg, width: 200, height: 100 }

function fixture({ autoReady = true, respond = true, timeout = false } = {}) {
  const target = new EventTarget()
  target.crypto = { randomUUID }
  target.setTimeout = (fn, delay) => setTimeout(fn, timeout && delay === RENDER_TIMEOUT_MS ? 15 : delay)
  target.clearTimeout = clearTimeout
  let frame
  const messages = []
  target.addEventListener('message', event => messages.push(event.data))
  const emit = (source, data) => {
    const event = new Event('message')
    Object.assign(event, { source, data })
    target.dispatchEvent(event)
  }
  frame = {
    postMessage(message) {
      messages.push(message)
      if (message.kind === 'ping' && autoReady) setTimeout(() => emit(frame, { namespace: RENDERER_NAMESPACE, nonce: message.nonce, kind: 'ready' }), 0)
      if (message.kind === 'render' && respond) setTimeout(() => emit(frame, { namespace: RENDERER_NAMESPACE, nonce: message.nonce, kind: 'svg', id: message.id, svg }), 0)
    },
  }
  return { target, frame, emit, messages }
}

test('buffers ready before frame attachment', async () => {
  const { target, frame, emit } = fixture()
  const engine = createPlantUmlEngine({ windowScope: target, sanitizeSvg: () => cleaned })
  emit(frame, { namespace: RENDERER_NAMESPACE, nonce: engine.nonce, kind: 'ready' })
  engine.attachFrame(frame)
  assert.deepEqual(await engine.render('Alice -> Bob'), cleaned)
  engine.dispose()
})

test('attaches first and completes the ping/ready handshake', async () => {
  const { target, frame, messages } = fixture()
  const engine = createPlantUmlEngine({ windowScope: target, sanitizeSvg: () => cleaned })
  engine.attachFrame(frame)
  assert.deepEqual(await engine.render('Alice -> Bob'), cleaned)
  assert.equal(messages.some(message => message.kind === 'ping'), true, JSON.stringify(messages))
  engine.dispose()
})

test('timeout survives frame cancellation and a fresh frame can recover', async () => {
  const { target, frame, emit } = fixture({ respond: false, timeout: true })
  const engine = createPlantUmlEngine({ windowScope: target, sanitizeSvg: () => cleaned })
  engine.attachFrame(frame)
  emit(frame, { namespace: RENDERER_NAMESPACE, nonce: engine.nonce, kind: 'ready' })
  await assert.rejects(engine.render('Alice -> Bob'), error => error.code === 'TIMEOUT')
  assert.equal(engine.frameGeneration.getSnapshot(), 1)
  const nextFrame = {
    postMessage(message) {
      if (message.kind === 'ping') setTimeout(() => emit(nextFrame, { namespace: RENDERER_NAMESPACE, nonce: message.nonce, kind: 'ready' }), 0)
      if (message.kind === 'render') setTimeout(() => emit(nextFrame, { namespace: RENDERER_NAMESPACE, nonce: message.nonce, kind: 'svg', id: message.id, svg }), 0)
    },
  }
  engine.attachFrame(nextFrame)
  assert.deepEqual(await engine.render('Alice -> Bob'), cleaned)
  engine.dispose()
})

test('disposal aborts pending renders and ignores future requests', async () => {
  const { target, frame } = fixture({ autoReady: false })
  const engine = createPlantUmlEngine({ windowScope: target, sanitizeSvg: () => cleaned })
  const pending = engine.render('Alice -> Bob')
  engine.dispose()
  await assert.rejects(pending, error => error.name === 'AbortError')
  await assert.rejects(engine.render('Alice -> Bob'), error => error.code === 'DISPOSED')
})
