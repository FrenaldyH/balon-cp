/** Sweep line: segments that touch are neighbours just before they do, so only neighbours are compared. */
import { byX, cross, touch, type Point } from '../../engine/geometry.ts'
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

export type Segment = [Point, Point]

/** Returns the numbers of two segments that touch, counted from 1, or undefined. */
export function* findTouching(input: Segment[]): Generator<Step, [number, number] | undefined> {
  const s = input.map(([p, q], i) => (byX(p, q) <= 0 ? { p, q, name: i + 1 } : { p: q, q: p, name: i + 1 }))
  type Item = (typeof s)[number]
  const below = (a: Item, b: Item) => {
    const v = a.p[0] < b.p[0] ? cross(a.p, a.q, b.p) : a.p[0] > b.p[0] ? -cross(b.p, b.q, a.p) : b.p[1] - a.p[1]
    return v !== 0 ? v > 0 : a.name < b.name
  }
  const events = s.flatMap((item) => [
    { x: item.p[0], end: false, item },
    { x: item.q[0], end: true, item },
  ])
  events.sort((a, b) => a.x - b.x || Number(a.end) - Number(b.end) || a.item.name - b.item.name)
  const active: Item[] = []
  const passed = new Set<Item>()

  /** `now` is orange, `pair` is the pair that is compared. */
  const show = (line: string, note: string, x?: number, now?: Item, pair: Item[] = [], hit = false): Step => {
    const tone = (a: Item): Tone | undefined => (hit && pair.includes(a) ? 'done' : a === now ? 'active' : pair.includes(a) ? 'candidate' : passed.has(a) ? 'discard' : undefined)
    return {
      line,
      note,
      panels: [
        {
          kind: 'plane',
          label: 'Garis sapu bergerak ke kanan',
          points: s.flatMap((a) => [
            { id: `p${a.name}`, x: a.p[0], y: a.p[1], text: String(a.name), tone: tone(a) },
            { id: `q${a.name}`, x: a.q[0], y: a.q[1], tone: tone(a) },
          ]),
          lines: [
            ...s.map((a) => ({ id: `s${a.name}`, from: a.p, to: a.q, tone: tone(a) })),
            ...(x === undefined ? [] : [{ id: 'sweep', from: [x, 0] as Point, to: [x, 20] as Point, tone: 'active' as const }]),
          ],
        },
        { kind: 'array', label: 'Ruas yang aktif, dari bawah ke atas', slots: s.length, cells: active.map((a) => ({ id: a.name, text: a.name, tone: tone(a) })) },
      ],
    }
  }
  const names = (list: Item[]) => (list.length ? list.map((a) => a.name).sort((a, b) => a - b).join(' dan ') : 'Tidak ada')

  yield show('sort', 'Urutkan semua ujung dari kiri ke kanan. Ruas menjadi aktif di ujung kirinya dan selesai di ujung kanannya.')
  for (const { x, end, item } of events) {
    if (!end) {
      const at = active.findIndex((a) => below(item, a))
      const i = at < 0 ? active.length : at
      const others = [...active]
      active.splice(i, 0, item)
      const near = [active[i + 1], active[i - 1]].filter((a): a is Item => a !== undefined)
      yield {
        ...show('insert', `x = ${x}: ruas ${item.name} mulai. Tempatnya di daftar menurut ketinggian di garis sapu.`, x, item),
        ask: ask(
          `Ruas ${item.name} masuk ke daftar. Dengan ruas mana ia dibandingkan?`,
          names(near),
          [names(others), names(others.slice(0, 1)), names(others.slice(-1)), 'Tidak ada'],
          near.length ? 'Hanya tetangga tepat di bawah dan di atasnya. Untuk menyentuh yang lebih jauh, ia harus melewati tetangganya dulu.' : 'Tidak ada ruas lain yang aktif.',
        ),
      }
      for (const other of near) {
        const hit = touch(item.p, item.q, other.p, other.q)
        yield show('above', `Bandingkan ${item.name} dengan tetangganya, ${other.name}: ${hit ? 'bersentuhan!' : 'tidak bersentuhan.'}`, x, item, hit ? [item, other] : [other], hit)
        if (hit) return [item.name, other.name]
      }
    } else {
      const i = active.indexOf(item)
      active.splice(i, 1)
      passed.add(item)
      const pair = i > 0 && i < active.length ? [active[i - 1], active[i]] : []
      yield show('erase', `x = ${x}: ruas ${item.name} selesai dan keluar.${pair.length ? '' : ' Tidak ada pasangan tetangga baru.'}`, x, undefined, pair)
      if (pair.length) {
        const hit = touch(pair[0].p, pair[0].q, pair[1].p, pair[1].q)
        yield show('meet', `${pair[0].name} dan ${pair[1].name} sekarang bertetangga: ${hit ? 'bersentuhan!' : 'tidak bersentuhan.'}`, x, undefined, pair, hit)
        if (hit) return [pair[0].name, pair[1].name]
      }
    }
  }
  yield show('end', 'Semua ujung sudah dilewati, dan tidak ada tetangga yang bersentuhan. Jadi tidak ada pasangan sama sekali.')
  return undefined
}
