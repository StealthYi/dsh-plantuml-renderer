import React from 'react'
import zh from '../locale/zh.json' with { type: 'json' }
import en from '../locale/en.json' with { type: 'json' }
import {
  PACKAGE_NAME, LOCALE_NS, CHAT_FENCE_SLOT, DOCUMENT_SLOT, BUILTIN_MARKDOWN_KEY,
  WORKBENCH_ID, WORKBENCH_KIND, PLANTUML_LANGUAGES,
} from './constants.js'
import { createPlantUmlEngine } from './renderer.js'
import { PlantUmlEngineFrame } from './engine-frame.js'
import { PlantUmlFence } from './diagram.js'
import { PlantUmlWorkbench } from './workbench.js'
import { createDocumentMarkdownWrapper, DOCUMENT_PRIORITY } from './markdown.js'
import { PlantUmlGuideIcon } from './icons.js'
import { flattenDictionary } from './utils.js'

export function createClientPlugin(ReactRuntime = React, primitives) {
  const h = ReactRuntime.createElement
  return {
    inject: ['slots', 'locale', 'sidebarRightTabs', 'documentPreviews', 'theme'],
    apply(ctx) {
      ctx.effect(() => ctx.locale.register(LOCALE_NS, {
        zh: flattenDictionary(zh), en: flattenDictionary(en),
      }), 'plantuml: dictionaries')
      const t = ctx.locale.bind(LOCALE_NS)
      const engine = createPlantUmlEngine({ windowScope: window })
      ctx.effect(() => () => engine.dispose(), 'plantuml: renderer, requests and cache')
      ctx.effect(() => ctx.slots.inject('shell.overlay', () => ctx.slots.register({
        name: 'shell.overlay', id: `${PACKAGE_NAME}/engine-frame`, order: 0,
      }, () => h(PlantUmlEngineFrame, { engine }))), 'plantuml: local rendering frame')

      function Fence(props) {
        const dark = props.useTheme?.(snapshot => snapshot?.active?.colorScheme === 'dark') === true
        return h(PlantUmlFence, { ...props, t, engine, dark })
      }
      for (const language of PLANTUML_LANGUAGES) {
        ctx.effect(() => ctx.slots.inject(CHAT_FENCE_SLOT, () => ctx.slots.register({
          name: CHAT_FENCE_SLOT, id: `${PACKAGE_NAME}/${language}`, key: language, order: 100, locale: LOCALE_NS,
        }, Fence)), `plantuml: conversation ${language} fence`)
      }

      const MarkdownBody = createDocumentMarkdownWrapper({ ctx, engine, t, primitives })
      // A second -2 wrapper would throw. Never displace another plugin's wrapper.
      const documentConflict = ctx.slots.entries(DOCUMENT_SLOT).some(entry =>
        entry.options?.key === BUILTIN_MARKDOWN_KEY && (entry.options.priority ?? 0) <= DOCUMENT_PRIORITY)
      if (!documentConflict) {
        ctx.effect(() => ctx.slots.inject(DOCUMENT_SLOT, () => ctx.slots.register({
          name: DOCUMENT_SLOT, key: BUILTIN_MARKDOWN_KEY, priority: DOCUMENT_PRIORITY,
          locale: 'documentMarkdown',
        }, MarkdownBody)), 'plantuml: composable Markdown rendering')
      }

      ctx.effect(() => ctx.sidebarRightTabs.register({
        id: WORKBENCH_ID, kind: WORKBENCH_KIND, title: () => t('workbench.title'), keepMounted: true,
        guide: [{
          id: 'plantuml', order: 46, title: () => t('workbench.title'),
          description: () => t('workbench.description'), icon: PlantUmlGuideIcon,
        }],
      }), 'plantuml: workbench tab definition')
      function WorkbenchBody(props) {
        const tabInfo = props.useTabInfo?.()
        const dark = props.useTheme?.(snapshot => snapshot?.active?.colorScheme === 'dark') === true
        const draftScope = tabInfo?.panel?.id ?? 'default'
        return h(PlantUmlWorkbench, {
          key: `${props.sessionId}:${draftScope}`, engine, t, dark,
          sessionId: props.sessionId, draftScope, useDocumentPortal: props.useDocumentPortal,
          visible: tabInfo?.tab?.visible ?? true,
        })
      }
      function WorkbenchTitle() { return h('span', null, t('workbench.title')) }
      ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
        name: 'sidebar.right.pane.tab', key: WORKBENCH_ID, locale: LOCALE_NS,
      }, WorkbenchBody)), 'plantuml: workbench body')
      ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab.title', () => ctx.slots.register({
        name: 'sidebar.right.pane.tab.title', key: WORKBENCH_ID, locale: LOCALE_NS,
      }, WorkbenchTitle)), 'plantuml: workbench title')
    },
  }
}
