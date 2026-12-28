import React from 'react'
import { Icon } from './icons.js'
import { PLUGIN_STYLE_URL, MAX_SOURCE_LENGTH } from './constants.js'
import { PLUGIN_CSS } from './styles.js'
import { clampZoom, diagramSourceFilename, fitScale, friendlyRenderError, zoomFromWheel } from './utils.js'
import { downloadBlob, exportSvgPng } from './export.js'

const h = React.createElement

export const PluginStyles = React.memo(function PluginStyles() {
  return h('style', { href: PLUGIN_STYLE_URL, precedence: 'dsh-plantuml-renderer' }, PLUGIN_CSS)
})

export function ActionButton({ icon, label, text, disabled, pressed, primary, onClick, extraProps }) {
  return h('button', {
    type: 'button', className: `dshpuml-button${primary ? ' dshpuml-primary' : ''}`,
    title: label, 'aria-label': label, disabled, 'aria-pressed': pressed, onClick, ...extraProps,
  }, h(Icon, { name: icon }), text ? h('span', { className: 'dshpuml-button-text' }, text) : null)
}

export function errorText(error, t) {
  const keys = {
    EMPTY_SOURCE: 'empty', SOURCE_TOO_LARGE: 'tooLarge', ONE_DIAGRAM: 'oneDiagram',
    UNSAFE_SOURCE: 'unsafeSource', ENGINE_UNAVAILABLE: 'engineUnavailable', TIMEOUT: 'timeout',
    WORKER_FAILED: 'workerFailed', INVALID_SVG: 'invalidSvg', DISPOSED: 'engineUnavailable', BUSY: 'loading',
  }
  return keys[error?.code] ? t(`diagram.${keys[error.code]}`) : t('diagram.renderError')
}

export function SvgImage({ result, t, reloadKey, onRetry }) {
  const [url, setUrl] = React.useState('')
  const [failed, setFailed] = React.useState(false)
  React.useEffect(() => {
    setFailed(false)
    const objectUrl = URL.createObjectURL(new Blob([result.svg], { type: 'image/svg+xml;charset=utf-8' }))
    setUrl(objectUrl)
    return () => { URL.revokeObjectURL(objectUrl); setUrl('') }
  }, [result.svg, reloadKey])
  if (failed) return h('div', { className: 'dshpuml-state', role: 'alert' }, t('diagram.invalidSvg'),
    h(ActionButton, { icon: 'retry', label: t('diagram.retry'), text: t('diagram.retry'), onClick: onRetry }))
  return h('img', {
    className: 'dshpuml-image', src: url || undefined, alt: t('diagram.alt'), draggable: false,
    width: result.width, height: result.height, onError: () => setFailed(true),
  })
}

export function DiagramViewport({ result, t, onExpand, reloadKey, onRetry }) {
  const stageRef = React.useRef(null)
  const containerRef = React.useRef(null)
  const scaleRef = React.useRef(1)
  const [width, setWidth] = React.useState(0)
  const [zoom, setZoom] = React.useState(null)
  const fitted = fitScale(width, result.width)
  const scale = zoom ?? fitted
  scaleRef.current = scale
  const minimum = Math.min(0.1, fitted)

  React.useEffect(() => {
    setZoom(null)
    const measure = () => setWidth(Math.max(0, (containerRef.current?.clientWidth ?? 0) - 32))
    measure()
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure)
    if (containerRef.current) observer?.observe(containerRef.current)
    window.addEventListener('resize', measure)
    return () => { observer?.disconnect(); window.removeEventListener('resize', measure) }
  }, [result.svg])

  const changeZoom = direction => setZoom(clampZoom(scaleRef.current * (direction > 0 ? 1.25 : 0.8), minimum))
  React.useEffect(() => {
    const stage = stageRef.current
    if (!stage) return undefined
    const wheel = event => {
      if (!event.ctrlKey && !event.metaKey) return
      event.preventDefault()
      setZoom(zoomFromWheel(scaleRef.current, event.deltaY, event.deltaMode, stage.clientHeight, minimum))
    }
    stage.addEventListener('wheel', wheel, { passive: false })
    return () => stage.removeEventListener('wheel', wheel)
  }, [minimum, result.svg])

  return h('div', { className: 'dshpuml-viewport', ref: containerRef },
    h('div', { className: 'dshpuml-stage', ref: stageRef, tabIndex: 0, 'aria-label': t('diagram.alt'), title: t('diagram.wheelHint') },
      h('div', { className: 'dshpuml-canvas' },
        h('div', { className: 'dshpuml-image-host', style: { width: result.width * scale, height: result.height * scale } }, h(SvgImage, { result, t, reloadKey, onRetry })))),
    h('div', { className: 'dshpuml-view-controls' },
      h(ActionButton, { icon: 'zoomOut', label: t('diagram.zoomOut'), disabled: scale <= minimum, onClick: () => changeZoom(-1) }),
      h('span', { className: 'dshpuml-zoom-label', title: t('diagram.scale') }, `${Math.round(scale * 100)}%`),
      h(ActionButton, { icon: 'zoomIn', label: t('diagram.zoomIn'), disabled: scale >= 4, onClick: () => changeZoom(1) }),
      h(ActionButton, { icon: 'fit', label: t('diagram.fit'), onClick: () => setZoom(null) }),
      onExpand ? h(ActionButton, { icon: 'expand', label: t('diagram.expand'), onClick: onExpand }) : null))
}

class DiagramBoundary extends React.Component {
  constructor(props) { super(props); this.state = { failed: false, attempt: 0 } }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidUpdate(previousProps) {
    if (this.state.failed && previousProps.code !== this.props.code) this.setState({ failed: false })
  }
  render() {
    if (this.state.failed) return h('div', { className: 'dshpuml-card' }, h(PluginStyles),
      h('div', { className: 'dshpuml-error', role: 'alert' }, this.props.t('diagram.failed'),
        h(ActionButton, { icon: 'retry', label: this.props.t('diagram.retry'), text: this.props.t('diagram.retry'), onClick: () => this.setState(state => ({ failed: false, attempt: state.attempt + 1 })) })),
      h('pre', { className: 'dshpuml-source' }, this.props.code))
    return React.cloneElement(this.props.children, { key: this.state.attempt })
  }
}

export const PlantUmlDiagram = React.memo(function PlantUmlDiagram(props) {
  return h(DiagramBoundary, { code: props.code, t: props.t }, h(DiagramBody, props))
})

function DiagramBody({ code, engine, t, useDocumentPortal, streaming = false, visible = true, onRendered, dark = false, exportDisabled = false }) {
  const [state, setState] = React.useState({ status: 'loading' })
  const [showSource, setShowSource] = React.useState(false)
  const [expanded, setExpanded] = React.useState(false)
  const [retry, setRetry] = React.useState(0)
  const [feedback, setFeedback] = React.useState('')
  const [exporting, setExporting] = React.useState(false)
  const previousFocus = React.useRef(null)
  const lightboxRef = React.useRef(null)
  const feedbackTimer = React.useRef(undefined)
  const exportController = React.useRef(undefined)
  const Portal = useDocumentPortal ? useDocumentPortal() : undefined
  const generation = React.useSyncExternalStore(engine.frameGeneration.subscribe, engine.frameGeneration.getSnapshot, engine.frameGeneration.getSnapshot)
  const result = state.status === 'ready' ? state.result : undefined
  const hasError = state.status === 'error'
  const sourceVisible = showSource || hasError

  React.useEffect(() => {
    const source = String(code ?? '')
    onRendered?.(undefined)
    if (!visible) return undefined
    if (!source.trim()) { setState({ status: 'empty' }); return undefined }
    if (source.length > MAX_SOURCE_LENGTH) { setState({ status: 'error', error: { code: 'SOURCE_TOO_LARGE' } }); return undefined }
    if (streaming) { setState({ status: 'waiting' }); return undefined }
    const controller = new AbortController()
    let live = true
    setState({ status: 'loading', source })
    const timer = window.setTimeout(() => {
      engine.render(source, { signal: controller.signal, dark, label: t('diagram.alt') }).then(rendered => {
        if (!live) return
        setState({ status: 'ready', source, result: rendered })
        onRendered?.(rendered)
      }).catch(error => {
        if (!live || error?.name === 'AbortError') return
        setState({ status: 'error', source, error })
      })
    }, 160)
    return () => { live = false; controller.abort(); window.clearTimeout(timer) }
  }, [code, streaming, visible, dark, retry, generation, engine, t])

  React.useEffect(() => { if (!visible || !result) setExpanded(false) }, [visible, result])
  React.useEffect(() => {
    exportController.current?.abort()
    setExporting(false)
  }, [code, dark, visible, result?.svg])
  React.useEffect(() => {
    if (!expanded) return undefined
    previousFocus.current = document.activeElement
    const timer = window.setTimeout(() => lightboxRef.current?.querySelector('[data-plantuml-close]')?.focus(), 0)
    return () => {
      window.clearTimeout(timer)
      if (previousFocus.current?.isConnected) previousFocus.current.focus()
    }
  }, [expanded])
  React.useEffect(() => () => {
    window.clearTimeout(feedbackTimer.current)
    exportController.current?.abort()
  }, [])

  const notify = text => {
    window.clearTimeout(feedbackTimer.current)
    setFeedback(text)
    feedbackTimer.current = window.setTimeout(() => setFeedback(''), 2500)
  }
  const retryRender = () => {
    if (['ENGINE_UNAVAILABLE', 'TIMEOUT'].includes(state.error?.code)) engine.restartFrame()
    setRetry(value => value + 1)
  }
  const copySource = async () => {
    try { await navigator.clipboard.writeText(String(code ?? '')); notify(t('diagram.copied')) }
    catch { setShowSource(true); notify(t('diagram.copyFailed')) }
  }
  const downloadSvg = () => {
    try {
      downloadBlob(new Blob([result.svg], { type: 'image/svg+xml;charset=utf-8' }), 'plantuml-diagram.svg')
      notify(t('diagram.downloadStarted'))
    } catch (error) { notify(t('diagram.downloadFailed') + friendlyRenderError(error)) }
  }
  const downloadPng = async () => {
    if (!result || exporting) return
    const controller = new AbortController()
    exportController.current?.abort()
    exportController.current = controller
    setExporting(true)
    try {
      const blob = await exportSvgPng(result.svg, result.width, result.height, {
        background: dark ? '#101010' : '#ffffff', signal: controller.signal,
      })
      if (!controller.signal.aborted) { downloadBlob(blob, 'plantuml-diagram.png'); notify(t('diagram.downloadStarted')) }
    } catch (error) {
      if (error?.name !== 'AbortError') notify(t('diagram.downloadFailed') + friendlyRenderError(error))
    } finally { if (!controller.signal.aborted) setExporting(false) }
  }
  const expand = Portal && result ? () => setExpanded(true) : undefined
  const dialogKey = event => {
    if (event.key === 'Escape') { event.preventDefault(); setExpanded(false); return }
    if (event.key !== 'Tab') return
    const buttons = [...lightboxRef.current?.querySelectorAll('button:not([disabled]),[tabindex="0"]') ?? []]
    if (event.shiftKey && document.activeElement === buttons[0]) { event.preventDefault(); buttons.at(-1)?.focus() }
    else if (!event.shiftKey && document.activeElement === buttons.at(-1)) { event.preventDefault(); buttons[0]?.focus() }
  }

  return h('div', { className: 'dshpuml-card', 'data-plantuml-renderer': '' }, h(PluginStyles),
    h('div', { className: 'dshpuml-toolbar' },
      h('div', { className: 'dshpuml-title' }, h(Icon, { name: 'diagram' }), h('span', null, t('diagram.label'))),
      h('div', { className: 'dshpuml-actions' },
        h(ActionButton, { icon: 'source', label: result && sourceVisible ? t('diagram.diagram') : t('diagram.source'), text: result && sourceVisible ? t('diagram.diagram') : t('diagram.source'), pressed: sourceVisible, disabled: !result, onClick: () => setShowSource(value => !value) }),
        h(ActionButton, { icon: 'copy', label: t('diagram.copy'), onClick: copySource }),
        h(ActionButton, { icon: 'download', label: t('diagram.downloadSvg'), text: 'SVG', disabled: !result || exportDisabled, onClick: downloadSvg }),
        h(ActionButton, { icon: 'download', label: t('diagram.downloadPng'), text: exporting ? t('diagram.exporting') : 'PNG', disabled: !result || exporting || exportDisabled, onClick: downloadPng }))),
    feedback ? h('div', { className: 'dshpuml-notice', role: 'status', 'aria-live': 'polite' }, feedback) : null,
    hasError ? h('div', null,
      h('div', { className: 'dshpuml-error', role: 'alert' },
        h('div', { className: 'dshpuml-error-title' }, h(Icon, { name: 'error' }), errorText(state.error, t)),
        state.error?.message && !['UNSAFE_SOURCE', 'TIMEOUT'].includes(state.error.code) ? h('pre', { className: 'dshpuml-error-detail' }, friendlyRenderError(state.error)) : null,
        h('p', { className: 'dshpuml-error-hint' }, t('diagram.hint')),
        h(ActionButton, { icon: 'retry', label: t('diagram.retry'), text: t('diagram.retry'), onClick: retryRender }))) : null,
    sourceVisible ? h('pre', { className: 'dshpuml-source', tabIndex: 0, 'aria-label': t('diagram.sourceTitle') }, code)
      : result ? expanded && Portal ? h('div', { className: 'dshpuml-state dshpuml-expanded-notice' }, t('diagram.expandedNotice'))
        : h(DiagramViewport, { result, t, onExpand: expand, reloadKey: `${retry}:${generation}`, onRetry: retryRender })
        : h('div', { className: 'dshpuml-state', role: 'status', 'aria-busy': state.status === 'loading' },
          h(Icon, { name: 'diagram', size: 22 }), h('span', null, t(state.status === 'empty' ? 'workbench.empty' : state.status === 'waiting' ? 'diagram.waiting' : 'diagram.loading')),
          state.status === 'loading' ? h('progress', { className: 'dshpuml-progress', 'aria-label': t('diagram.loading') }) : null),
    expanded && Portal && result ? h(Portal, { onKeyDownCapture: dialogKey },
      h('div', { className: 'dshpuml-lightbox', role: 'dialog', 'aria-modal': true, 'aria-label': t('diagram.fullScreen'), ref: lightboxRef },
        h(PluginStyles),
        h('div', { className: 'dshpuml-lightbox-header' },
          h('div', { className: 'dshpuml-title' }, h(Icon, { name: 'diagram' }), h('span', null, t('diagram.fullScreen'))),
          h(ActionButton, { icon: 'close', label: t('diagram.close'), onClick: () => setExpanded(false), extraProps: { 'data-plantuml-close': '' } })),
        h(DiagramViewport, { result, t, reloadKey: `${retry}:${generation}`, onRetry: retryRender }))) : null)
}

export function PlantUmlFence({ code, streaming, children, ...props }) {
  if (streaming) return children
  return h('div', { className: 'dshpuml-document-fence' }, h(PlantUmlDiagram, { ...props, code, streaming: false }))
}
