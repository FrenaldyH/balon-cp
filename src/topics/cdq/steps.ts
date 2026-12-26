/** CDQ: halving the order of arrival removes one condition, two pointers and a Fenwick tree do the other two. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

export type Person = [x: number, y: number]
export const MAX = 9

/** Counts pairs where the later one has a larger x and a larger y. Values are 1..9. */
export function* growingPairs(people: Person[]): Generator<Step, number> {
  const p = people.map(([x, y], id) => ({ id, x, y }))
  type Item = (typeof p)[number]
  const inside: Item[] = []
  let total = 0

  /** `now` is the person of the right half that asks. `range` = [l, mid, r) is the part being joined. */
  const show = (line: string, note: string, range: [number, number, number] = [0, 0, 0], now?: Item, counted: Item[] = [], done = false): Step => {
    const [l, mid] = range
    const tone = (q: Item, i: number): Tone | undefined => (done ? 'done' : q === now ? 'active' : inside.includes(q) ? 'done' : i >= l && i < mid ? 'candidate' : undefined)
    return {
      line,
      note,
      panels: [
        {
          kind: 'array',
          label: 'Orang: x,y. Di bawahnya: urutan datang',
          slots: p.length,
          cells: p.map((q, i) => ({ id: q.id, text: `${q.x},${q.y}`, sub: q.id + 1, tone: tone(q, i) })),
          pointers: range[2] > range[0] ? [{ at: l, label: 'kiri' }, { at: mid, label: 'kanan' }] : [],
        },
        {
          kind: 'array',
          label: 'Fenwick tree: banyak orang per nilai y',
          slots: MAX,
          cells: Array.from({ length: MAX }, (_, i) => {
            const here = inside.filter((q) => q.y === i + 1)
            return { id: i, text: here.length, sub: i + 1, tone: here.some((q) => counted.includes(q)) ? 'candidate' : now?.y === i + 1 ? 'active' : undefined }
          }),
        },
        { kind: 'array', label: 'Pasangan yang sudah ditemukan', slots: 1, cells: [{ id: 'total', text: total, tone: done ? 'done' : undefined }] },
      ],
    }
  }

  yield show('halves', 'Cari pasangan: yang datang belakangan punya x lebih besar dan y lebih besar. Belah barisan menjadi dua.')

  function* solve(l: number, r: number): Generator<Step> {
    if (r - l < 2) return
    const mid = (l + r) >> 1
    yield* solve(l, mid)
    yield* solve(mid, r)
    const range: [number, number, number] = [l, mid, r]
    yield show('halves', `Gabungkan dua bagian. Semua yang di kiri datang lebih dulu, jadi urutan datang tidak perlu diperiksa lagi.`, range)
    let i = l
    for (let j = mid; j < r; j++) {
      const q = p[j]
      const entering = p.slice(i, mid).filter((o) => o.x < q.x)
      i += entering.length
      inside.push(...entering)
      yield show(
        'insert',
        entering.length ? `Orang ${q.id + 1} punya x = ${q.x}. Masukkan y dari orang kiri yang x-nya lebih kecil: ${entering.map((o) => o.y).join(', ')}.` : `Orang ${q.id + 1} punya x = ${q.x}. Tidak ada orang kiri baru yang x-nya lebih kecil.`,
        range,
        q,
      )
      const counted = inside.filter((o) => o.y < q.y)
      const step = show('count', `Yang sudah masuk dan y-nya di bawah ${q.y}: ${counted.length}.`, range, q)
      total += counted.length
      yield {
        ...step,
        ask: ask(
          `Orang ${q.id + 1} punya y = ${q.y}. Berapa pasangan baru yang didapat?`,
          counted.length,
          [inside.length, counted.length + 1, Math.max(0, counted.length - 1), inside.filter((o) => o.y <= q.y).length],
          `Semua yang ada di Fenwick tree sudah datang lebih dulu dan x-nya lebih kecil. Tinggal hitung yang y-nya di bawah ${q.y}.`,
        ),
      }
      yield show('count', `Tambahkan ${counted.length}. Totalnya sekarang ${total}.`, range, q, counted)
    }
    inside.length = 0
    yield show('clear', 'Kosongkan Fenwick tree dengan membatalkan yang tadi dimasukkan.', range)
    p.splice(l, r - l, ...p.slice(l, r).sort((a, b) => a.x - b.x || a.y - b.y))
    yield show('merge', 'Urutkan bagian ini menurut x. Urutan datang di dalamnya tidak dibutuhkan lagi.')
  }
  yield* solve(0, p.length)
  yield show('end', `Selesai: ${total} pasangan.`, undefined, undefined, [], true)
  return total
}
