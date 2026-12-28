import { createRenderQueue } from './render-queue.js'
import { sanitizePlantUmlSvg } from './security.js'
import { assertPlantUmlSource, friendlyRenderError, PlantUmlError } from './utils.js'
import { RENDER_TIMEOUT_MS } from './constants.js'

export const RENDERER_NAMESPACE = 'dsh-plantuml-renderer'

/** Owns the local frame transport, request cancellation, and bounded result cache. */
export function createPlantUmlEngine({ windowScope, requestRender, sanitizeSvg = sanitizePlantUmlSvg } = {}) {
  const scope = windowScope ?? window
  let nonce = scope.crypto.randomUUID()
  const queue = createRenderQueue({ maxCacheEntries: 32, maxPending: 24 })
  const frameListeners = new Set()
  const requests = new Map()
  let sequence = 0
  let frame
  let earlyReadySource
  let ready = false
  let disposed = false
  let generation = 0
  let readyWaiters = []
  let frameTimer
  const cancelled = () => new DOMException('Rendering cancelled', 'AbortError')

  function resetReady(error = new PlantUmlError('ENGINE_UNAVAILABLE', 'The local PlantUML rendering frame was restarted')) {
    scope.clearTimeout(frameTimer)
    for (const waiter of readyWaiters.splice(0)) {
      scope.clearTimeout(waiter.timer)
      waiter.cleanup?.()
      waiter.reject(error)
    }
  }

  function rejectRequests(error) {
    for (const request of [...requests.values()]) request.finish(error)
  }

  const onMessage = event => {
    const message = event.data
    if (message?.namespace !== RENDERER_NAMESPACE || message.nonce !== nonce) return
    if (!frame) {
      if (message.kind === 'ready') earlyReadySource = event.source
      return
    }
    if (event.source !== frame) return
    if (message.kind === 'ready') {
      ready = true
      scope.clearTimeout(frameTimer)
      const waiters = readyWaiters.splice(0)
      for (const waiter of waiters) {
        scope.clearTimeout(waiter.timer)
        waiter.cleanup?.()
        waiter.resolve()
      }
      return
    }
    if (!ready || !Number.isSafeInteger(message.id)) return
    const request = requests.get(message.id)
    if (!request) return
    if (message.kind === 'svg' && typeof message.svg === 'string') request.finish(undefined, message.svg)
    else if (message.kind === 'error') {
      const codes = ['UNSAFE_SOURCE', 'ONE_DIAGRAM', 'EMPTY_SOURCE', 'SOURCE_TOO_LARGE']
      request.finish(new PlantUmlError(codes.includes(message.code) ? message.code : 'RENDER_FAILED', friendlyRenderError(message.message)))
    }
  }
  scope.addEventListener('message', onMessage)

  function waitForFrame(signal) {
    if (disposed) return Promise.reject(new PlantUmlError('DISPOSED', 'The PlantUML renderer was disabled'))
    if (signal?.aborted) return Promise.reject(cancelled())
    if (ready && frame) return Promise.resolve()
    return new Promise((resolve, reject) => {
      const abort = () => {
        const index = readyWaiters.indexOf(waiter)
        if (index >= 0) readyWaiters.splice(index, 1)
        scope.clearTimeout(waiter.timer)
        cleanup()
        reject(cancelled())
      }
      const cleanup = () => signal?.removeEventListener('abort', abort)
      const waiter = { resolve, reject, cleanup, timer: undefined }
      readyWaiters.push(waiter)
      signal?.addEventListener('abort', abort, { once: true })
      waiter.timer = scope.setTimeout(() => {
        const index = readyWaiters.indexOf(waiter)
        if (index >= 0) readyWaiters.splice(index, 1)
        cleanup()
        reject(new PlantUmlError('ENGINE_UNAVAILABLE', 'The local PlantUML rendering frame did not start'))
      }, 6000)
    })
  }

  function sendRequest(source, { dark, signal }) {
    if (requestRender) return requestRender(source, { dark, signal, windowScope: scope })
    return new Promise((resolve, reject) => {
      if (!frame) { reject(new PlantUmlError('ENGINE_UNAVAILABLE', 'The local PlantUML frame is unavailable')); return }
      if (signal?.aborted) { reject(cancelled()); return }
      const id = ++sequence
      const abort = () => finish(cancelled())
      const finish = (error, result) => {
        if (!requests.delete(id)) return
        scope.clearTimeout(timer)
        signal?.removeEventListener('abort', abort)
        if (error) reject(error)
        else resolve(result)
      }
      const timer = scope.setTimeout(() => {
        finish(new PlantUmlError('TIMEOUT', 'PlantUML rendering timed out'))
        restartFrame(signal)
      }, RENDER_TIMEOUT_MS)
      requests.set(id, { finish })
      signal?.addEventListener('abort', abort, { once: true })
      try { frame.postMessage({ namespace: RENDERER_NAMESPACE, nonce, kind: 'render', id, source, dark }, '*') }
      catch (error) { finish(new PlantUmlError('ENGINE_UNAVAILABLE', friendlyRenderError(error), { cause: error })) }
    })
  }

  function restartFrame(preserveSignal) {
    if (disposed) return
    ready = false
    frame = undefined
    resetReady()
    rejectRequests(new PlantUmlError('ENGINE_UNAVAILABLE', 'The rendering frame was restarted'))
    queue.cancelPending(preserveSignal)
    generation++
    for (const listener of [...frameListeners]) listener()
  }

  return {
    get nonce() { return nonce },
    setNonce(nextNonce) {
      if (disposed || nonce === nextNonce) return
      rejectRequests(new PlantUmlError('ENGINE_UNAVAILABLE', 'The rendering frame was replaced'))
      resetReady()
      ready = false
      frame = undefined
      earlyReadySource = undefined
      nonce = nextNonce
    },
    render(source, { signal, dark = false, label = 'PlantUML diagram' } = {}) {
      if (disposed) return Promise.reject(new PlantUmlError('DISPOSED', 'The PlantUML renderer was disabled'))
      let text
      try { text = assertPlantUmlSource(source) } catch (error) { return Promise.reject(error) }
      return queue.enqueue(JSON.stringify([text, dark, label]), async workSignal => {
        await waitForFrame(workSignal)
        const svg = await sendRequest(text, { dark, signal: workSignal })
        if (disposed) throw new PlantUmlError('DISPOSED', 'The PlantUML renderer was disabled')
        const result = sanitizeSvg(svg, label, scope)
        if (!result) throw new PlantUmlError('INVALID_SVG', 'The PlantUML engine returned an invalid or oversized SVG')
        return result
      }, signal)
    },
    attachFrame(nextFrame) {
      if (disposed) return
      if (nextFrame !== frame) {
        rejectRequests(new PlantUmlError('ENGINE_UNAVAILABLE', 'The rendering frame was replaced'))
        frame = nextFrame
        ready = earlyReadySource === nextFrame
        earlyReadySource = undefined
      }
      if (!ready) {
        try { frame.postMessage({ namespace: RENDERER_NAMESPACE, nonce, kind: 'ping' }, '*') }
        catch (error) { rejectRequests(new PlantUmlError('ENGINE_UNAVAILABLE', friendlyRenderError(error))) }
      } else {
        const waiters = readyWaiters.splice(0)
        for (const waiter of waiters) { scope.clearTimeout(waiter.timer); waiter.cleanup?.(); waiter.resolve() }
      }
    },
    detachFrame(oldFrame) {
      if (frame !== oldFrame) return
      frame = undefined
      ready = false
      earlyReadySource = undefined
      resetReady()
      rejectRequests(new PlantUmlError('ENGINE_UNAVAILABLE', 'The rendering frame was unmounted'))
    },
    restartFrame,
    frameGeneration: {
      getSnapshot: () => generation,
      subscribe(listener) { frameListeners.add(listener); return () => { frameListeners.delete(listener) } },
    },
    dispose() {
      disposed = true
      scope.removeEventListener('message', onMessage)
      ready = false
      frame = undefined
      resetReady(cancelled())
      rejectRequests(cancelled())
      queue.dispose()
      frameListeners.clear()
    },
  }
}
