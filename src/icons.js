import React from 'react'
const h = React.createElement
const paths = {
  diagram: ['M3 3h7v5H3zM14 11h7v5h-7zM3 16h7v5H3zM6.5 8v8M6.5 13H14'],
  source: ['M8 4 3 12l5 8M16 4l5 8-5 8M14 3 10 21'],
  copy: ['M8 8h12v13H8zM16 8V3H3v13h5'],
  download: ['M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5'],
  zoomIn: ['M9 16a7 7 0 1 1 0-14 7 7 0 0 1 0 14ZM14 14l7 7M9 5v8M5 9h8'],
  zoomOut: ['M9 16a7 7 0 1 1 0-14 7 7 0 0 1 0 14ZM14 14l7 7M5 9h8'],
  fit: ['M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M8 8h8v8H8z'],
  expand: ['M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6'],
  close: ['m5 5 14 14M19 5 5 19'],
  retry: ['M20 11a8 8 0 1 0-2 6M20 3v8h-8'],
  error: ['M12 3 2 21h20L12 3ZM12 9v5m0 3h.01'],
  check: ['m4 12 5 5L20 6'],
}

export function Icon({ name, size = 16 }) {
  return h('svg', {
    width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
    strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
  }, h('path', { d: paths[name] ?? paths.diagram }))
}

export function PlantUmlGuideIcon() {
  return h('svg', {
    width: 28, height: 28, viewBox: '0 0 28 28', fill: 'none', stroke: 'currentColor',
    strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
  }, h('rect', { x: 3, y: 3, width: 9, height: 6, rx: 1.5 }),
  h('rect', { x: 3, y: 19, width: 9, height: 6, rx: 1.5 }),
  h('rect', { x: 18, y: 11, width: 7, height: 6, rx: 1.5 }),
  h('path', { d: 'M7.5 9v10M7.5 14H18' }))
}
