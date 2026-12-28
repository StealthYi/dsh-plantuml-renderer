export const PACKAGE_NAME = '@stealthyi/dsh-plantuml-renderer'
export const LOCALE_NS = 'dsh-plantuml-renderer'
export const CHAT_FENCE_SLOT = 'conversation.chat.markdown.fence'
export const DOCUMENT_SLOT = 'sidebar.right.tab.document'
export const BUILTIN_MARKDOWN_KEY = '@deepseek-ai/dsh-client-ui-sidebar-documentpreview/markdown'
export const WORKBENCH_ID = `${PACKAGE_NAME}/workbench`
export const WORKBENCH_KIND = 'plantuml-workbench'
export const MAX_SOURCE_LENGTH = 100_000
export const MAX_DOCUMENT_LENGTH = 2_000_000
export const MAX_SVG_BYTES = 3 * 1024 * 1024
export const MAX_DIAGRAM_SIDE = 8192
export const RENDER_TIMEOUT_MS = 20_000
export const PLANTUML_LANGUAGES = ['plantuml', 'puml', 'uml']
export const PLUGIN_STYLE_URL = `${PACKAGE_NAME}/styles`

export function languageWord(value) {
  return /^[A-Za-z0-9_-]+/.exec(String(value ?? '').trim())?.[0].toLowerCase() ?? ''
}

export function isPlantUmlLanguage(value) {
  return PLANTUML_LANGUAGES.includes(languageWord(value))
}
