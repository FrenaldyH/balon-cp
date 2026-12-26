/** Slope trick: keep a convex curve only by the places where its slope changes. */
import { ask } from '../../engine/run.ts'
import type { PlanePanel, Step, Tone } from '../../engine/types.ts'

const TOP = 10

/** Returns the fewest unit changes that make `a` non-decreasing. Values are 0..20. */
export function* slopeTrick(a: number[]): Generator<Step, number> {
  let bends: number[] = [] // largest first
  const best: number[] = []
  let cost = 0

  /** The curve above its lowest value. `rise` is the bend after which it goes up again, if that part still exists. */
  const plane = (rise: number | null, x: number | null): PlanePanel => {
    const left = rise === null ? bends : bends.slice(1)
    const f = (y: number) => left.reduce((sum, p) => sum + Math.max(0, p - y), rise === null ? 0 : Math.max(0, y - rise))
    const lines: PlanePanel['lines'] = []
    const xs = [...new Set([0, ...bends, 20])].sort((p, q) => p - q)
    for (let i = 1; i < xs.length; i++) {
      let [p, q] = [xs[i - 1], xs[i]]
      const slope = (f(q) - f(p)) / (q - p)
      if (Math.min(f(p), f(q)) >= TOP) continue
      if (f(p) > TOP) p = q - (TOP - f(q)) / -slope
      if (f(q) > TOP) q = p + (TOP - f(p)) / slope
      lines.push({ id: `l${xs[i - 1]}`, from: [p, Math.min(TOP, f(p))], to: [q, Math.min(TOP, f(q))], tone: slope > 0 ? 'active' : slope === 0 ? 'done' : undefined })
    }
    const tone = (p: number): Tone | undefined => (p === rise ? 'active' : p === x ? 'candidate' : undefined)
    return {
      kind: 'plane',
      label: 'Ongkos tambahan (ke atas) kalau angka terakhir paling besar y (ke kanan)',
      top: TOP,
      points: [...new Set(bends)].filter((p) => f(p) <= TOP).map((p) => ({ id: `b${p}`, x: p, y: f(p), text: bends.filter((q) => q === p).length > 1 ? `×${bends.filter((q) => q === p).length}` : undefined, tone: tone(p) })),
      lines,
    }
  }

  const show = (line: string, note: string, now = -1, rise: number | null = null, final = false): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'array',
        label: final ? 'Hasilnya, dan di bawahnya angka semula' : 'Angka yang harus dibuat tidak turun',
        cells: a.map((x, i) => ({ id: i, text: final ? best[i] : x, sub: final ? x : '', tone: final ? (best[i] === x ? undefined : 'done') : i === now ? 'active' : i < now ? 'done' : undefined })),
      },
      plane(rise, now >= 0 ? a[now] : null),
      {
        kind: 'array',
        label: `Titik tekuk, terbesar dulu. Ongkos sejauh ini: ${cost}`,
        slots: a.length + 1,
        cells: bends.map((p, i) => ({ id: i, text: p, tone: i === 0 && rise !== null ? 'active' : undefined })),
      },
    ],
  })

  yield show('add', 'Tanya: berapa ongkos termurah kalau angka terakhir tidak lebih dari y? Jawabannya sebuah kurva, dan sekarang masih datar di 0.')
  for (const [i, x] of a.entries()) {
    bends = [...bends, x, x].sort((p, q) => q - p)
    const extra = bends[0] - x
    yield {
      ...show('add', `Angka ${x} menambah kurva |${x} − y|: menekuk dua kali di ${x}, turun di kirinya dan naik di kanannya.`, i, bends[0]),
      ask: ask(
        `Titik tekuk terbesar ${bends[0]}, angka sekarang ${x}. Ongkosnya bertambah berapa?`,
        extra,
        [bends[0], x, extra + 1, 0, 2 * extra],
        extra ? `Dasar kurva sekarang ada tepat sebelum ${bends[0]}, dan ${x} harus dinaikkan sejauh ${bends[0]} − ${x} = ${extra} (atau yang sebelumnya diturunkan, sama mahalnya).` : `${x} tidak lebih kecil dari yang sebelumnya, jadi boleh dibiarkan.`,
      ),
    }
    cost += extra
    bends = bends.slice(1)
    best.push(bends[0])
    yield show('cut', `${extra ? `Ongkos naik ${extra} menjadi ${cost}` : `Ongkos tetap ${cost}`}. Bagian yang naik dibuang: angka berikutnya selalu boleh lebih besar.`, i)
  }
  for (let i = a.length - 2; i >= 0; i--) best[i] = Math.min(best[i], best[i + 1])
  yield show('back', `Total ongkos ${cost}. Hasilnya dibaca dari belakang: tiap angka memakai titik tekuk terbesarnya, tapi tidak lebih dari angka sesudahnya.`, -1, null, true)
  return cost
}
