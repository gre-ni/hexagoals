/**
 * Single source for every visual decision.
 * Canvas drawing reads `theme`; React components read `ui` class strings.
 * Nothing outside src/visuals/ should hardcode a colour, width or font.
 */

/** Default colour cycle assigned to projects on creation (stored in the DB). */
export const PROJECT_PALETTE = [
  '#c94f4f',
  '#4f7fc9',
  '#4fc98a',
  '#c9a24f',
  '#8a4fc9',
  '#4fbec9',
] as const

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
    /** How much lighter a subitem tile is than its project colour (0–1). */
    subitemLighten: 0.45,
  },
  baseTile: {
    fill: '#5a5566',
    stroke: '#38343f',
    lineWidth: 2,
  },
  setupTile: {
    /** Setup tiles show a washed-out project colour with a dashed edge. */
    lightenAmount: 0.65,
    dash: [4, 3],
  },
  oneoffTile: {
    /** One-off tasks: their own category colour, outside the project palette. */
    fill: '#8d86a8',
  },
} as const

/** Mix a #rrggbb colour toward white by `amount` (0 = unchanged, 1 = white). */
export function lighten(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16)
  const mix = (c: number) => Math.round(c + (255 - c) * amount)
  const r = mix((n >> 16) & 255)
  const g = mix((n >> 8) & 255)
  const b = mix(n & 255)
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`
}

export const ui = {
  app: 'flex h-screen',
  panel: 'w-80 shrink-0 overflow-y-auto border-r border-gray-300 bg-white p-4',
  panelTitle: 'mb-4 text-lg font-bold',
  project: 'mb-5',
  projectHeader: 'flex items-center gap-2 font-semibold',
  colorTag: 'inline-block h-3 w-3 shrink-0 rounded-sm',
  itemBlock: 'mt-2 ml-3',
  item: 'group flex items-center gap-2 text-sm',
  subitem: 'group ml-5 mt-1 flex items-center gap-2 text-sm',
  itemDone: 'text-gray-400 line-through',
  taskText: 'cursor-pointer text-left hover:underline',
  deleteX:
    'ml-auto cursor-pointer px-1 text-gray-400 opacity-0 group-hover:opacity-100 hover:text-red-600',
  modalBackdrop: 'fixed inset-0 z-20 flex items-center justify-center bg-black/30',
  modal: 'flex w-72 flex-col gap-2 border border-gray-300 bg-white p-4',
  modalTitle: 'text-sm font-semibold',
  menuButton: 'border border-gray-400 px-2 py-0.5 text-left text-sm hover:bg-gray-100',
  select: 'border border-gray-300 px-1 py-0.5 text-sm',
  form: 'mt-1 flex gap-1',
  subForm: 'ml-5',
  input: 'min-w-0 flex-1 border border-gray-300 px-1 py-0.5 text-sm',
  button: 'border border-gray-400 px-2 text-sm',
  tooltip:
    'pointer-events-none absolute z-10 rounded bg-gray-900 px-2 py-1 text-xs whitespace-nowrap text-white',
  zoomControls: 'absolute right-4 bottom-4 flex flex-col gap-1',
  zoomButton:
    'h-8 w-8 border border-gray-400 bg-white text-lg leading-none select-none',
  centerScreen: 'flex h-screen flex-col items-center justify-center gap-3',
} as const
