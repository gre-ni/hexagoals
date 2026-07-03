/**
 * Single source for every visual decision.
 * Canvas drawing reads `theme`; React components read `ui` class strings.
 * Nothing outside src/visuals/ should hardcode a colour, width or font.
 */

export const theme = {
  canvas: {
    background: '#f7f6f2',
    backdropStroke: '#e4e1d8',
    backdropLineWidth: 1,
  },
  tile: {
    openFill: '#ffffff',
    doneFill: '#b8b8b8',
    stroke: '#4a4a4a',
    lineWidth: 1.5,
  },
} as const

export const ui = {
  app: 'flex h-screen',
  panel: 'w-80 shrink-0 overflow-y-auto border-r border-gray-300 bg-white p-4',
  panelTitle: 'mb-4 text-lg font-bold',
  project: 'mb-5',
  projectName: 'font-semibold',
  list: 'mt-2 ml-3',
  listName: 'text-sm font-medium',
  item: 'ml-3 mt-1 flex items-center gap-2 text-sm',
  itemDone: 'text-gray-400 line-through',
  form: 'mt-1 flex gap-1',
  input: 'min-w-0 flex-1 border border-gray-300 px-1 py-0.5 text-sm',
  button: 'border border-gray-400 px-2 text-sm',
  centerScreen: 'flex h-screen flex-col items-center justify-center gap-3',
} as const
