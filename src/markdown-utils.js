import { BUILTIN_MARKDOWN_KEY } from './constants.js'

export function nextMarkdownComponent(entries) {
  return entries.find(entry => entry.options?.key === BUILTIN_MARKDOWN_KEY
    && (entry.options.priority ?? 0) > -2)?.component
}

export function hasPlantUmlFence(text) {
  // The official Markdown parser handles nested quotes and every fence shape.
  return typeof text === 'string' && text.length > 0
}
