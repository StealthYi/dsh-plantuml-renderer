import React from 'react'
import { BUILTIN_MARKDOWN_KEY, DOCUMENT_SLOT, MAX_DOCUMENT_LENGTH, PLANTUML_LANGUAGES } from './constants.js'
import { PlantUmlDiagram } from './diagram.js'
import { nextMarkdownComponent, hasPlantUmlFence } from './markdown-utils.js'

const h = React.createElement
const DOCUMENT_PRIORITY = -2

export function createDocumentMarkdownWrapper({ ctx, engine, t, primitives }) {
  function MarkdownWithPlantUml(props) {
    const Original = nextMarkdownComponent(ctx.slots.entries(DOCUMENT_SLOT))
    const existing = primitives.useMarkdownDelegate()
    const previousRenderCode = existing.renderCode
    const dark = props.useTheme?.(snapshot => snapshot?.active?.colorScheme === 'dark') === true
    const text = props.content?.kind === 'text' ? props.content.text : ''
    const codeLabels = React.useMemo(() => ({
      copyLabel: props.t('code.copy'), copiedLabel: props.t('code.copied'),
      toolbarLabels: {
        codeLabel: props.t('codeBlock.title'), wrapLabel: props.t('codeBlock.wrap'), unwrapLabel: props.t('codeBlock.unwrap'),
      },
    }), [props.t])
    const renderCode = React.useCallback(fence => {
      if (PLANTUML_LANGUAGES.includes(fence.lang)) {
        return h('div', { className: 'dshpuml-document-fence' }, h(PlantUmlDiagram, {
          code: fence.code, streaming: fence.streaming, engine, t,
          useDocumentPortal: props.useDocumentPortal,
          dark,
        }))
      }
      if (previousRenderCode) return previousRenderCode(fence)
      if (fence.lang === 'math' && !fence.streaming) return h(primitives.FenceMathBlock, { code: fence.code })
      return h(primitives.FenceCodeBlock, {
        lang: fence.lang, code: fence.code, streaming: fence.streaming, labels: codeLabels,
      })
    }, [previousRenderCode, engine, t, props.useDocumentPortal, dark, codeLabels])
    const delegate = React.useMemo(() => ({ ...existing, renderCode }), [existing, renderCode])
    if (!Original) return h('pre', { className: 'dshpuml-source' }, text)
    if (!text || text.length > MAX_DOCUMENT_LENGTH || !hasPlantUmlFence(text)) return h(Original, props)
    return h(primitives.MarkdownDelegateProvider, delegate, h(Original, props))
  }

  return MarkdownWithPlantUml
}

export { DOCUMENT_PRIORITY, nextMarkdownComponent, hasPlantUmlFence }
