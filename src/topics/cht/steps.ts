/** Convex hull trick: keep only the lines that are the lowest somewhere, then search among them. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

export type Line = [m: number, b: number]

/** Returns the lowest value of m·x + b over all lines, at x = q. Slopes and starts are 0..20. */
export function* lowestAt(lines: Line[], q: number): Generator<Step, number> {
  const all = lines.map(([m, b], id) => ({ id, m, b, text: m === 0 ? `${b}` : `${m === 1 ? '' : m}x${b ? `+${b}` : ''}` }))
  type Item = (typeof all)[number]
  all.sort((p, r) => r.m - p.m || p.b - r.b)
  const at = (l: Item, x: number) => l.m * x + l.b
  const meet = (p: Item, r: Item) => (r.b - p.b) / (p.m - r.m)
  const round = (x: number) => String(Math.round(x * 10) / 10).replace('.', ',')
  const kept: Item[] = []
  const gone = new Set<Item>()

  /** `now` is orange, `lit` yellow. The vertical line at q appears once the question starts. */
  const show = (line: string, note: string, now?: Item, lit: Item[] = kept, asking = false, best?: Item): Step => {
    const tone = (l: Item): Tone | undefined => (l === best ? 'done' : l === now ? 'active' : gone.has(l) ? 'discard' : lit.includes(l) ? 'candidate' : undefined)
    return {
      line,
      note,
      panels: [
        {
          kind: 'plane',
          label: 'Ongkos (ke atas) menurut jarak (ke kanan)',
          points: [
            ...all.map((l) => ({ id: `b${l.id}`, x: 0, y: l.b, text: l.text, tone: tone(l) })),
            ...(best && at(best, q) <= 20 ? [{ id: 'best', x: q, y: at(best, q), tone: 'done' as const }] : []),
          ],
          lines: [
            ...all.map((l) => {
              const x = l.m === 0 ? 20 : Math.min(20, (20 - l.b) / l.m)
              return { id: `l${l.id}`, from: [0, l.b] as [number, number], to: [x, at(l, x)] as [number, number], tone: tone(l) }
            }),
            ...(asking ? [{ id: 'q', from: [q, 0] as [number, number], to: [q, 20] as [number, number], tone: 'active' as const }] : []),
          ],
        },
        { kind: 'array', label: 'Garis yang disimpan, dari curam ke landai', slots: all.length, cells: kept.map((l) => ({ id: l.id, text: l.text, tone: tone(l) })) },
      ],
    }
  }

  yield show('sort', 'Tiap garis adalah satu taksi: tarif buka, lalu ongkos per km. Urutkan dari yang paling curam.')
  for (const l of all) {
    const last = kept[kept.length - 1]
    if (last?.m === l.m) {
      gone.add(l)
      yield show('same', `${l.text} sejajar dengan ${last.text} dan tidak pernah lebih murah. Lewati.`, l)
      continue
    }
    while (kept.length >= 2) {
      const [a, b] = [kept[kept.length - 2], kept[kept.length - 1]]
      const [from, to] = [meet(a, b), meet(b, l)]
      // Exact version of from < to, without division.
      const useful = (l.b - a.b) * (a.m - b.m) > (b.b - a.b) * (a.m - l.m)
      yield {
        ...show('pop', `Garis baru ${l.text}. Apakah ${b.text} masih pernah menjadi yang termurah?`, l, [a, b]),
        ask: ask(
          `${b.text} mengalahkan ${a.text} mulai x = ${round(from)}, dan dikalahkan ${l.text} mulai x = ${round(to)}. Masih dibutuhkan?`,
          useful ? 'Ya, simpan' : 'Tidak, buang',
          ['Ya, simpan', 'Tidak, buang'],
          useful ? `Di antara x = ${round(from)} dan ${round(to)}, ${b.text} yang paling rendah.` : `Saat ${b.text} baru mulai menang, ${l.text} sudah tidak lebih mahal. Tidak ada jarak yang hanya dimenangkan ${b.text}.`,
        ),
      }
      if (useful) break
      kept.pop()
      gone.add(b)
      yield show('pop', `${b.text} tidak pernah menjadi satu-satunya yang termurah. Buang.`, l)
    }
    kept.push(l)
    yield show('push', `Simpan ${l.text}.`, l)
  }

  let lo = 0
  let hi = kept.length - 1
  yield show('compare', `Sekarang jarak ${q} km. Garis yang tersisa menang bergantian dari kiri ke kanan, jadi bisa binary search.`, undefined, kept, true)
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    const [a, b] = [kept[mid], kept[mid + 1]]
    const right = at(a, q) >= at(b, q)
    yield {
      ...show('compare', `Bandingkan dua garis bersebelahan di x = ${q}: ${a.text} dan ${b.text}.`, undefined, [a, b], true),
      ask: ask(
        `Di x = ${q}, ${a.text} bernilai ${at(a, q)} dan ${b.text} bernilai ${at(b, q)}. Garis terbaik ada di mana?`,
        right ? `${b.text} atau lebih landai` : `${a.text} atau lebih curam`,
        [`${b.text} atau lebih landai`, `${a.text} atau lebih curam`],
        right ? 'Yang lebih landai sudah tidak lebih mahal di sini, jadi giliran yang curam sudah lewat.' : 'Yang curam masih lebih murah, jadi giliran yang lebih landai belum tiba.',
      ),
    }
    if (right) lo = mid + 1
    else hi = mid
  }
  const value = at(kept[lo], q)
  yield show('end', `Yang terendah di x = ${q} adalah ${kept[lo].text}, nilainya ${value}.`, undefined, [], true, kept[lo])
  return value
}
