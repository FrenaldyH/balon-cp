/** Sweeps over arrivals and departures from left to right. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

export type Guest = [from: number, to: number]

export function* mostGuests(guests: Guest[]): Generator<Step, number> {
  const events = guests.flatMap(([from, to], g) => [
    { id: `${g}+`, g, at: from, change: 1 },
    { id: `${g}-`, g, at: to, change: -1 },
  ])
  const name = (g: number) => String.fromCharCode(65 + g)
  const inside = new Set<number>()
  let [best, bestAt, bestGroup] = [0, 0, [] as number[]]

  /** `done` events have been handled; the sweep line stands at the last of them. */
  const show = (line: string, note: string, done = 0): Step => {
    const ended = line === 'end'
    const at = ended ? bestAt : events[done - 1]?.at
    const tone = (g: number): Tone | undefined =>
      ended ? (bestGroup.includes(g) ? 'done' : undefined) : inside.has(g) ? 'candidate' : events.slice(0, done).some((e) => e.g === g) ? 'discard' : undefined
    const y = (g: number) => 13.5 - 2.4 * g
    return {
      line,
      note,
      panels: [
        {
          kind: 'plane',
          top: 15,
          label: `Mendatar = waktu. Sekarang ${inside.size} tamu, terbanyak ${best}`,
          points: guests.map(([from], g) => ({ id: name(g), x: from, y: y(g), text: name(g), tone: tone(g) })),
          lines: [
            ...guests.map(([from, to], g) => ({ id: `g${g}`, from: [from, y(g)] as [number, number], to: [to, y(g)] as [number, number], tone: tone(g) })),
            { id: 'sweep', from: [at ?? 0, 0], to: [at ?? 0, 15], tone: 'active' },
          ],
        },
        {
          kind: 'array',
          label: 'Kejadian (angka kecil = waktunya)',
          slots: events.length,
          cells: events.map((e, i) => ({ id: e.id, text: e.change > 0 ? '+1' : '−1', sub: e.at, tone: ended || i < done - 1 ? 'done' : i === done - 1 ? 'active' : undefined })),
        },
      ],
    }
  }

  yield show('events', 'Tiap tamu menjadi dua kejadian: +1 saat datang, −1 saat pergi. Di antara dua kejadian, banyak tamu tidak berubah.')
  const tie = events.find((e) => e.change > 0 && events.some((f) => f.change < 0 && f.at === e.at))
  yield {
    ...show('events', 'Kejadiannya belum urut waktu.'),
    ask: tie && ask(`Di waktu ${tie.at} ada yang pergi dan ada yang datang. Mana yang diproses dulu?`, 'Yang pergi (−1)', ['Yang datang (+1)'], 'Di soal ini, tamu yang pergi tidak bertemu tamu yang baru datang. Kalau +1 didahulukan, keduanya terhitung bersamaan.'),
  }
  events.sort((a, b) => a.at - b.at || a.change - b.change)
  /** Asks for the number of guests after the next event. */
  const question = (i: number) =>
    events[i] && ask(`Kejadian berikutnya ${events[i].change > 0 ? '+1' : '−1'} di waktu ${events[i].at}. Berapa tamu setelahnya?`, inside.size + events[i].change, [inside.size, inside.size - events[i].change].filter((v) => v >= 0), `${inside.size} ${events[i].change > 0 ? '+' : '−'} 1. Tidak perlu memeriksa semua tamu lagi.`)
  yield { ...show('sort', 'Urutkan menurut waktu. Kalau waktunya sama, −1 lebih dulu.'), ask: tie ? undefined : question(0) }
  for (let i = 0; i < events.length; i++) {
    const { g, at, change } = events[i]
    if (change > 0) inside.add(g)
    else inside.delete(g)
    const record = inside.size > best
    if (record) [best, bestAt, bestGroup] = [inside.size, at, [...inside]]
    yield { ...show('apply', `Waktu ${at}: ${name(g)} ${change > 0 ? 'datang' : 'pergi'}. Sekarang ${inside.size} tamu${record ? ', rekor baru' : ''}.`, i + 1), ask: question(i + 1) }
  }
  yield show('end', `Paling banyak ${best} tamu sekaligus, mulai waktu ${bestAt}: ${bestGroup.map(name).sort().join(', ')}.`)
  return best
}
