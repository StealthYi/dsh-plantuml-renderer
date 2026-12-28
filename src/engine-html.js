import { ENGINE_SOURCE } from './engine-code.js'

export function engineHtml(nonce) {
  const escapedNonce = JSON.stringify(nonce).replace(/</gu, '\\u003c')
  return `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval'; style-src 'unsafe-inline'; connect-src 'none'; img-src data: blob:; font-src data:; worker-src 'none'; base-uri 'none'; form-action 'none'"></head><body><script>globalThis.__DSH_PLANTUML_NONCE__=${escapedNonce};${ENGINE_SOURCE.replace(/<\/script/giu, '<\\/script')}</script></body></html>`
}
