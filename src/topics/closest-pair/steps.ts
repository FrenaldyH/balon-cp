/** Closest pair with a sweep: a point only has to look inside a box as wide as the best distance so far. */
import { byX, dist2, type Point } from '../../engine/geometry.ts'
import { ask } from '../../engine/run.ts'
import type { PlanePanel, Step, Tone } from '../../engine/types.ts'

/** Returns the smallest squared distance. Needs at least two points. */
export function* closestPair(input: Point[]): Generator<Step, number> {
  const p = [...input].sort(byX).map((at, i) => ({ at, name: i + 1 }))
  type Item = (typeof p)[number]
  let best = Infinity
  let pair: Item[] = []
  let window: Item[] = []
  const gone = new Set<Item>()
  const clip = (v: number) => Math.min(20, Math.max(0, v))

  /** `now` is orange, `near` yellow. The box around `now` shows where a better partner could be. */
  const show = (line: string, note: string, now?: Item, near: Item[] = [], end = false): Step => {
    const tone = (q: Item): Tone | undefined => (q === now ? 'active' : near.includes(q) ? 'candidate' : end && pair.includes(q) ? 'done' : gone.has(q) ? 'discard' : undefined)
    const lines: PlanePanel['lines'] = pair.length ? [{ id: 'best', from: pair[0].at, to: pair[1].at, tone: 'done' }] : []
    if (now) {
      const [x, y] = now.at
      const d = Math.sqrt(best)
      lines.push({ id: 'sweep', from: [x, 0], to: [x, 20], tone: 'active' })
      if (d < 20) {
        const [left, low, high] = [clip(x - d), clip(y - d), clip(y + d)]
        const box: Point[] = [[x, low], [left, low], [left, high], [x, high]]
        for (let i = 0; i < 3; i++) lines.push({ id: `box${i}`, from: box[i], to: box[i + 1], tone: 'candidate' })
      }
    }
    return {
      line,
      note,
      panels: [
        { kind: 'plane', label: 'Titik diberi nomor dari kiri ke kanan', points: p.map((q) => ({ id: `${q.name}`, x: q.at[0], y: q.at[1], text: String(q.name), tone: tone(q) })), lines },
        { kind: 'array', label: 'Jendela, diurutkan dari y terkecil', slots: p.length, cells: window.map((q) => ({ id: q.name, text: q.name, sub: q.at[1], tone: tone(q) })) },
        { kind: 'array', label: 'Kuadrat jarak terbaik', slots: 1, cells: [{ id: 'best', text: best === Infinity ? '∞' : best, tone: end ? 'done' : undefined }] },
      ],
    }
  }

  yield show('sort', 'Urutkan titik menurut x. Tiap titik hanya mencari pasangan di sebelah kirinya.')
  for (const q of p) {
    const d = Math.sqrt(best)
    const far = window.filter((o) => o.at[0] + d <= q.at[0])
    if (far.length) {
      window = window.filter((o) => !far.includes(o))
      far.forEach((o) => gone.add(o))
      yield show('drop', `Titik ${q.name}. Yang tertinggal √${best} atau lebih di kiri tidak mungkin lebih baik: buang ${far.map((o) => o.name).join(', ')}.`, q)
    }
    const near = window.filter((o) => Math.abs(o.at[1] - q.at[1]) <= Math.ceil(d))
    const say = (list: Item[]) => (list.length ? list.map((o) => o.name).sort((a, b) => a - b).join(', ') : 'Tidak ada')
    if (window.length) {
      yield {
        ...show('measure', `Titik ${q.name}: ambil dari jendela hanya yang selisih y-nya cukup kecil.`, q),
        ask: ask(
          `Jarak terbaik sekarang ${best === Infinity ? 'belum ada' : `√${best}`}. Titik mana yang perlu diukur jaraknya ke ${q.name}?`,
          say(near),
          [say(p.slice(0, q.name - 1)), say(window), 'Tidak ada', say(window.slice(0, 1))],
          near.length ? 'Hanya yang ada di dalam kotak. Di luar kotak, selisih x atau y saja sudah terlalu besar.' : 'Kotaknya kosong, jadi tidak ada yang bisa mengalahkan jarak terbaik.',
        ),
      }
    }
    for (const o of near) {
      const now = dist2(o.at, q.at)
      const better = now < best
      const [dx, dy] = [q.at[0] - o.at[0], Math.abs(q.at[1] - o.at[1])]
      if (better) {
        best = now
        pair = [o, q]
      }
      yield show('measure', `Ke titik ${o.name}: ${dx}² + ${dy}² = ${now}. ${better ? 'Ini yang terdekat sejauh ini.' : `Tidak lebih dekat dari ${best}.`}`, q, [o])
    }
    window.push(q)
    window.sort((a, b) => a.at[1] - b.at[1] || a.at[0] - b.at[0])
    yield show('insert', `Titik ${q.name} masuk ke jendela.`, q)
  }
  yield show('end', `Terdekat: titik ${pair.map((q) => q.name).join(' dan ')}, dengan kuadrat jarak ${best}.`, undefined, [], true)
  return best
}
