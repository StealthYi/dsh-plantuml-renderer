import React from 'react'
import { engineHtml } from './engine-html.js'

const h = React.createElement

/** Hidden renderer infrastructure; the visible UI stays in ordinary React slots. */
export function PlantUmlEngineFrame({ engine }) {
  const frameRef = React.useRef(null)
  const [generation, setGeneration] = React.useState(engine.frameGeneration.getSnapshot())
  React.useEffect(() => engine.frameGeneration.subscribe(() => setGeneration(engine.frameGeneration.getSnapshot())), [engine])
  const nonce = React.useMemo(() => `${engine.nonce}-${generation}`, [engine, generation])
  const markup = React.useMemo(() => engineHtml(nonce), [nonce])
  React.useLayoutEffect(() => engine.setNonce(nonce), [engine, nonce])
  React.useEffect(() => () => {
    engine.detachFrame(frameRef.current)
    frameRef.current = null
  }, [engine])
  return h('iframe', {
    key: nonce,
    title: 'Local PlantUML rendering engine',
    'aria-hidden': true,
    tabIndex: -1,
    sandbox: 'allow-scripts',
    referrerPolicy: 'no-referrer',
    srcDoc: markup,
    style: { position: 'fixed', left: '-10000px', top: 0, width: '1px', height: '1px', border: 0, opacity: 0, pointerEvents: 'none' },
    onLoad: event => {
      frameRef.current = event.currentTarget.contentWindow
      engine.attachFrame(frameRef.current)
    },
  })
}
