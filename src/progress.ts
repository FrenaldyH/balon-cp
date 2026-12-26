/**
 * Progress and preferences, kept in localStorage.
 *
 * All GitHub Pages sites of one user share the same storage, hence the 'balon:' prefix.
 * Storage can be blocked (private mode): the site then still works, but forgets on reload.
 */
import { useSyncExternalStore } from 'react'

const KEY = 'balon:v1'

export interface Saved {
  /** Problem url to the date it was marked as accepted. */
  ac: Record<string, string>
  lastTopic?: string
  guess: boolean
  /** Whether the code stands beside the drawing. */
  code: boolean
  /** Unset means: the same as the device. */
  theme?: 'light' | 'dark'
}

const EMPTY: Saved = { ac: {}, guess: true, code: true }

/** Accepts only the known shape, so a broken or foreign file cannot damage the state. */
function clean(data: unknown): Saved {
  const d = (data && typeof data === 'object' ? data : {}) as Partial<Saved>
  const ac = d.ac && typeof d.ac === 'object' ? Object.entries(d.ac).filter(([k, v]) => /^https?:/.test(k) && typeof v === 'string') : []
  return {
    ac: Object.fromEntries(ac),
    lastTopic: typeof d.lastTopic === 'string' ? d.lastTopic : undefined,
    guess: d.guess !== false,
    code: d.code !== false,
    theme: d.theme === 'light' || d.theme === 'dark' ? d.theme : undefined,
  }
}

function load(): Saved {
  try {
    return clean(JSON.parse(localStorage.getItem(KEY) ?? '{}'))
  } catch {
    return EMPTY
  }
}

let state = load()
const listeners = new Set<() => void>()

/** Changes part of the state, saves it, and tells every component that uses it. */
export function save(change: Partial<Saved>) {
  state = { ...state, ...change }
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Storage is blocked or full: keep the state in memory only.
  }
  for (const l of listeners) l()
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

// Another tab changed the progress: read it again.
addEventListener('storage', (e) => {
  if (e.key !== KEY) return
  state = load()
  for (const l of listeners) l()
})

export const useProgress = () => useSyncExternalStore(subscribe, () => state)

/** Marks a problem as accepted, or removes the mark. */
export function toggleAc(url: string) {
  const { [url]: old, ...rest } = state.ac
  save({ ac: old ? rest : { ...state.ac, [url]: new Date().toISOString().slice(0, 10) } })
}

/** Downloads the accepted marks as a JSON file. */
export function exportFile() {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([JSON.stringify({ ac: state.ac }, null, 2)], { type: 'application/json' }))
  a.download = 'balon-progres.json'
  a.click()
  URL.revokeObjectURL(a.href)
}

/** Adds the marks of an exported file to the current ones. Returns how many were new. */
export async function importFile(file: File): Promise<number> {
  let data: unknown
  try {
    data = JSON.parse(await file.text())
  } catch {
    throw new Error('File tidak valid. Pilih file JSON hasil ekspor dari Balon.')
  }
  const { ac } = clean(data)
  const added = Object.keys(ac).filter((k) => !state.ac[k]).length
  if (!Object.keys(ac).length) throw new Error('File ini tidak memuat status AC. Pilih file JSON hasil ekspor dari Balon.')
  save({ ac: { ...ac, ...state.ac } })
  return added
}
