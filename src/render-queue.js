import { PlantUmlError } from './utils.js'

/** A bounded, cancellable queue. Aborting one view never cancels a shared render. */
export function createRenderQueue({ maxCacheEntries = 32, maxPending = 24 } = {}) {
  const cache = new Map()
  const pending = new Set()
  let tail = Promise.resolve()
  let disposed = false
  const cancelled = () => new DOMException('Rendering cancelled', 'AbortError')

  function forCaller(entry, signal) {
    if (signal?.aborted) return Promise.reject(cancelled())
    if (entry.settled) return entry.promise
    entry.waiters++
    return new Promise((resolve, reject) => {
      let done = false
      const finish = (callback, value) => {
        if (done) return
        done = true
        signal?.removeEventListener('abort', abort)
        entry.waiters--
        if (entry.waiters === 0 && !entry.settled) entry.abort()
        callback(value)
      }
      const abort = () => finish(reject, cancelled())
      signal?.addEventListener('abort', abort, { once: true })
      entry.promise.then(value => finish(resolve, value), error => finish(reject, error))
    })
  }

  function createEntry(key, work) {
    if (pending.size >= maxPending) throw new PlantUmlError('BUSY', 'Too many diagrams are waiting to render')
    const controller = new AbortController()
    let resolve
    let reject
    const promise = new Promise((yes, no) => { resolve = yes; reject = no })
    const entry = {
      key, controller, promise, waiters: 0, settled: false,
      resolve(value) {
        if (entry.settled) return
        entry.settled = true
        pending.delete(entry)
        if (controller.signal.aborted) reject(cancelled())
        else resolve(value)
      },
      reject(error) {
        if (entry.settled) return
        entry.settled = true
        pending.delete(entry)
        if (cache.get(key) === entry && (controller.signal.aborted || disposed || error.name !== 'AbortError')) cache.delete(key)
        reject(error)
      },
      abort() {
        if (entry.settled) return
        if (!controller.signal.aborted) controller.abort(cancelled())
        entry.reject(cancelled())
      },
    }
    pending.add(entry)
    cache.set(key, entry)
    while (cache.size > maxCacheEntries) {
      const oldest = cache.keys().next().value
      if (cache.get(oldest)?.waiters > 0 && pending.size < maxCacheEntries) break
      cache.delete(oldest)
    }
    const result = tail.then(async () => {
      if (disposed || controller.signal.aborted) throw cancelled()
      return work(controller.signal)
    })
    tail = result.then(value => entry.resolve(value), error => {
      entry.reject(controller.signal.aborted ? cancelled() : error)
    })
    return entry
  }

  return {
    enqueue(key, work, signal) {
      if (disposed) return Promise.reject(new PlantUmlError('DISPOSED', 'The PlantUML renderer was disabled'))
      if (signal?.aborted) return Promise.reject(cancelled())
      try {
        let entry = cache.get(key)
        if (entry) {
          cache.delete(key)
          cache.set(key, entry)
        } else entry = createEntry(key, work)
        return forCaller(entry, signal)
      } catch (error) { return Promise.reject(error) }
    },
    cancelPending(preserveSignal) {
      cache.clear()
      for (const entry of [...pending]) if (entry.controller.signal !== preserveSignal) entry.abort()
    },
    dispose() {
      disposed = true
      cache.clear()
      for (const entry of [...pending]) entry.abort()
      pending.clear()
    },
  }
}
