import React from 'react'
import { ActionButton, PlantUmlDiagram, PluginStyles } from './diagram.js'
import { Icon } from './icons.js'
import { EXAMPLES } from './examples.js'
import { diagramSourceFilename, formatText, friendlyRenderError, plantUmlMarkdown } from './utils.js'
import { downloadBlob } from './export.js'

const h = React.createElement

export function PlantUmlWorkbench({ engine, t, dark, sessionId = 'default', draftScope = 'default', visible = true, useDocumentPortal }) {
  const draftKey = `dsh-plantuml:draft:${sessionId}:${draftScope}`
  const [source, setSource] = React.useState(() => {
    try { return localStorage.getItem(draftKey) ?? EXAMPLES.sequence } catch { return EXAMPLES.sequence }
  })
  const [previewSource, setPreviewSource] = React.useState(source)
  const [sample, setSample] = React.useState('')
  const [revision, setRevision] = React.useState(0)
  const [feedback, setFeedback] = React.useState('')
  const [rendered, setRendered] = React.useState(undefined)
  const [checking, setChecking] = React.useState(false)
  const [checkProgress, setCheckProgress] = React.useState({ completed: 0, total: 4 })
  const [checkResult, setCheckResult] = React.useState('')
  const feedbackTimer = React.useRef(undefined)
  const checkController = React.useRef(undefined)
  const stale = source !== previewSource

  React.useEffect(() => {
    try { localStorage.setItem(draftKey, source) } catch { setFeedback(t('workbench.draftFailed')) }
  }, [draftKey, source, t])
  React.useEffect(() => () => {
    window.clearTimeout(feedbackTimer.current)
    checkController.current?.abort()
  }, [])
  React.useEffect(() => {
    if (!visible) { checkController.current?.abort(); setChecking(false) }
    if (stale) setRendered(undefined)
  }, [visible, stale])
  const notify = message => {
    window.clearTimeout(feedbackTimer.current)
    setFeedback(message)
    feedbackTimer.current = window.setTimeout(() => setFeedback(''), 2500)
  }
  const previewNow = () => { setPreviewSource(source); setRevision(value => value + 1) }
  const chooseSample = event => {
    const key = event.target.value
    setSample(key)
    if (!EXAMPLES[key]) return
    setSource(EXAMPLES[key])
    setPreviewSource(EXAMPLES[key])
    setRevision(value => value + 1)
  }
  const copyMarkdown = async () => {
    try { await navigator.clipboard.writeText(plantUmlMarkdown(source)); notify(t('workbench.markdownCopied')) }
    catch { notify(t('diagram.copyFailed')) }
  }
  const downloadSource = () => downloadBlob(new Blob([source], { type: 'text/plain;charset=utf-8' }), diagramSourceFilename(source))
  const checkEngine = async () => {
    checkController.current?.abort()
    const controller = new AbortController()
    checkController.current = controller
    setChecking(true)
    setCheckProgress({ completed: 0, total: 4 })
    setCheckResult('')
    let passed = 0
    let completed = 0
    try {
      for (const key of ['sequence', 'class', 'activity', 'usecase']) {
        try {
          const result = await engine.render(EXAMPLES[key], { dark, signal: controller.signal, label: t(`samples.${key}`) })
          if (result.width > 0 && result.height > 0) passed++
          setCheckProgress({ completed: ++completed, total: 4 })
        } catch (error) {
          if (error?.name === 'AbortError') return
          setCheckResult(friendlyRenderError(error) || t('workbench.selfTestFailed'))
          return
        }
      }
      if (!controller.signal.aborted) setCheckResult(formatText(t('workbench.selfTestSummary'), { passed, total: 4 }))
    } finally { setChecking(false) }
  }

  return h('div', { className: 'dshpuml-workbench', style: { display: visible ? 'flex' : 'none' } }, h(PluginStyles),
    h('div', { className: 'dshpuml-workbench-header' },
      h('div', null, h('h3', null, t('workbench.title')), h('p', { className: 'dshpuml-workbench-description' }, t('workbench.description')))),
    h('div', null,
      h('div', { className: 'dshpuml-editor-label' },
        h('label', { htmlFor: `dshpuml-editor-${sessionId}-${draftScope}` }, t('workbench.source')),
        h('select', { className: 'dshpuml-sample-select', value: sample, onChange: chooseSample, 'aria-label': t('workbench.sample') },
          h('option', { value: '' }, t('workbench.sample')),
          Object.keys(EXAMPLES).map(key => h('option', { key, value: key }, t(`samples.${key}`))))),
      h('textarea', {
        id: `dshpuml-editor-${sessionId}-${draftScope}`, className: 'dshpuml-editor', value: source, spellCheck: false,
        'aria-label': t('workbench.editorLabel'), placeholder: t('workbench.empty'),
        onChange: event => setSource(event.target.value),
        onKeyDown: event => { if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); previewNow() } },
      }),
      h('div', { className: 'dshpuml-editor-actions' },
        h(ActionButton, { icon: 'diagram', label: t('workbench.renderNow'), text: t('workbench.renderNow'), primary: true, onClick: previewNow }),
        h(ActionButton, { icon: 'copy', label: t('workbench.copyMarkdown'), text: t('workbench.copyMarkdown'), onClick: copyMarkdown }),
        h(ActionButton, { icon: 'download', label: t('workbench.downloadSource'), text: t('workbench.downloadSource'), onClick: downloadSource }),
        h(ActionButton, { icon: 'close', label: t('workbench.clear'), text: t('workbench.clear'), onClick: () => { setSource(''); setPreviewSource(''); setRevision(value => value + 1) } })),
      h('div', { className: 'dshpuml-editor-label' },
        h('span', null, t('workbench.keyboardHint')),
        h('span', null, `${source.length.toLocaleString()} ${t('workbench.characters')}`))),
    h('div', { className: 'dshpuml-runtime' },
      h('span', { className: 'dshpuml-runtime-status', 'data-state': rendered ? 'ready' : 'checking' }, h(Icon, { name: rendered ? 'check' : 'diagram' }), h('span', null, t(rendered ? 'workbench.ready' : 'workbench.runtime'))),
      h(ActionButton, { icon: 'retry', label: t('workbench.checkAgain'), disabled: checking, onClick: () => { engine.restartFrame(); previewNow(); checkEngine() } })),
    feedback ? h('div', { className: 'dshpuml-notice', role: 'status' }, feedback) : null,
    stale ? h('div', { className: 'dshpuml-notice', role: 'status' }, t('workbench.stalePreview')) : null,
    checkResult ? h('div', { className: 'dshpuml-notice', role: 'status' }, checkResult) : null,
    h(PlantUmlDiagram, {
      code: previewSource, engine, t, dark, visible, useDocumentPortal, exportDisabled: stale,
      key: revision, onRendered: result => setRendered(result),
    }),
    h('div', { className: 'dshpuml-editor-actions' },
      checking ? h('span', { className: 'dshpuml-notice', role: 'status' }, formatText(t('workbench.checkProgress'), checkProgress)) : null,
      h(ActionButton, { icon: checking ? 'close' : 'check', label: checking ? t('workbench.cancelCheck') : t('workbench.selfTest'), text: checking ? t('workbench.cancelCheck') : t('workbench.selfTest'), onClick: checking ? () => { checkController.current?.abort(); setChecking(false); setCheckResult('') } : checkEngine })),
    h('p', { className: 'dshpuml-privacy' }, t('workbench.privacy')))
}
