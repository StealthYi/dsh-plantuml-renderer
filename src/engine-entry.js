import '@plantuml/core/viz-global.js'
import '@plantuml/core/themes.js'
import { renderToString } from '@plantuml/core/plantuml.js'
import { assertPlantUmlSource, friendlyRenderError } from './utils.js'

// This code runs in a disposable, script-sandboxed off-screen document.
// It needs DOM for PlantUML's text measurement and SVG generation.
globalThis.PLANTUML_VIZ = globalThis.Viz
globalThis.PLANTUML_FILE_LOADER = () => Promise.reject(new Error('External file includes are disabled'))
globalThis.PLANTUML_STDLIB_BASE = ''
globalThis.PLANTUML_STDLIB_LOADER = (_url, _success, error) => error('Offline renderer: standard-library includes are not bundled')
const deniedNetwork = () => Promise.reject(new Error('Network access is disabled in the PlantUML renderer'))
globalThis.fetch = deniedNetwork
globalThis.XMLHttpRequest = undefined
globalThis.WebSocket = undefined
globalThis.EventSource = undefined

const nonce = globalThis.__DSH_PLANTUML_NONCE__
const send = message => parent.postMessage({ namespace: 'dsh-plantuml-renderer', nonce, ...message }, '*')
addEventListener('message', event => {
  const message = event.data
  if (event.source !== parent || message?.namespace !== 'dsh-plantuml-renderer' || message.nonce !== nonce) return
  if (message.kind === 'ping') { send({ kind: 'ready' }); return }
  if (message.kind !== 'render' || !Number.isSafeInteger(message.id)) return
  try {
    const lines = assertPlantUmlSource(message.source).split('\n')
    renderToString(lines, svg => send({ id: message.id, kind: 'svg', svg }),
      error => send({ id: message.id, kind: 'error', code: 'RENDER_FAILED', message: friendlyRenderError(error) }),
      { dark: message.dark === true, maxSvgSize: 8192 })
  } catch (error) {
    send({ id: message.id, kind: 'error', code: error.code ?? 'RENDER_FAILED', message: friendlyRenderError(error) })
  }
})
send({ kind: 'ready' })
