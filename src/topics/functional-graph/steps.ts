/** Walks along the only outgoing edge until a node repeats. */
import { ellipse } from '../../engine/layout.ts'
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** `go[i]` is where node i + 1 points to, counted from 1. Returns the number of nodes on cycles. */
export function* findCycles(go: number[]): Generator<Step, number> {
  const ids = go.map((_, i) => i + 1)
  const next = (v: number) => go[v - 1]
  const pos = ellipse(ids)
  const cycle = new Set<number>()
  /** Nodes that belong to finished walks. */
  const old = new Set<number>()
  let path: number[] = []

  const show = (line: string, note: string, at = 0): Step => {
    const tone = (v: number): Tone | undefined => (v === at ? 'active' : cycle.has(v) ? 'done' : path.includes(v) ? 'candidate' : old.has(v) ? 'discard' : undefined)
    return {
      line,
      note,
      panels: [
        {
          kind: 'graph',
          directed: true,
          label: 'Tiap simpul punya tepat satu panah keluar',
          nodes: ids.map((v) => ({ id: v, ...pos.get(v)!, text: String(v), tone: tone(v) })),
          edges: ids.map((v) => ({ from: v, to: next(v), tone: v === at ? 'active' : cycle.has(v) ? 'done' : undefined })),
        },
        {
          kind: 'array',
          label: path.length ? `Perjalanan dari ${path[0]}` : 'Perjalanan',
          slots: go.length,
          cells: path.map((v) => ({ id: v, text: v, tone: tone(v) ?? 'candidate' })),
        },
      ],
    }
  }

  /** Asks what it means that u points to v. */
  const question = (u: number) => {
    const v = next(u)
    const [fresh, loop, joined] = [`Lanjut berjalan ke ${v}`, 'Ada siklus baru', 'Bergabung ke perjalanan lama']
    const again = path.includes(v)
    return ask(
      `Panah ${u} menuju ${v}. Apa artinya?`,
      again ? loop : old.has(v) ? joined : fresh,
      [fresh, loop, joined],
      again ? `${v} sudah ada di perjalanan ini, jadi kita berputar.` : old.has(v) ? `${v} sudah diselesaikan perjalanan sebelumnya. Siklusnya, kalau ada, sudah ditandai.` : `${v} belum pernah dikunjungi.`,
    )
  }

  yield show('walk', `Dari simpul mana pun, ikuti panahnya terus. Hanya ada ${go.length} simpul, jadi cepat atau lambat pasti ada yang terulang.`)
  for (const s of ids) {
    if (old.has(s)) continue
    path = []
    let u = s
    while (!old.has(u) && !path.includes(u)) {
      path.push(u)
      yield { ...show('walk', path.length === 1 ? `Mulai perjalanan baru dari ${u}.` : `Ikuti panah ke ${u}.`, u), ask: question(u) }
      u = next(u)
    }
    if (path.includes(u)) {
      const loop = path.slice(path.indexOf(u))
      for (const v of loop) cycle.add(v)
      yield show('cycle', `${u} terulang di perjalanan yang sama. Siklusnya ${[...loop, u].join(' → ')}${loop.length < path.length ? '; sisanya hanya ekor yang masuk ke sana' : ''}.`)
    } else {
      yield show('old', `${u} milik perjalanan lama, jadi tidak ada siklus baru. Semua simpul di jalur ini hanya ekor.`)
    }
    for (const v of path) old.add(v)
  }
  path = []
  yield show('end', `Selesai: ${cycle.size} dari ${go.length} simpul berada di siklus. Tiap simpul dilewati sekali saja.`)
  return cycle.size
}
