/** Range updates as two changes in the difference array, then one prefix sum. */
import { ask } from '../../engine/run.ts'
import type { Step } from '../../engine/types.ts'

export type Update = [l: number, r: number, v: number]

const signed = (v: number) => (v > 0 ? `+${v}` : String(v).replace('-', '−'))

/** Brackets only where a minus would follow a plus. */
const term = (v: number) => (v < 0 ? `(${v})` : v)

export function* applyAll(n: number, updates: Update[]): Generator<Step, number[]> {
  const d: number[] = Array.from({ length: n + 1 }, () => 0)
  const a: number[] = []

  /** `now` is the changed entry of d; `range` paints the cells an update is about. */
  const show = (line: string, note: string, now = -1, range?: Update): Step => ({
    line,
    note,
    panels: [
      { kind: 'array', label: 'd: selisih dengan elemen sebelumnya', cells: d.map((v, i) => ({ id: i, text: v, sub: i, tone: i === now ? 'active' : undefined })) },
      {
        kind: 'array',
        label: 'a: hasil akhir',
        slots: n + 1,
        cells: Array.from({ length: n }, (_, i) => ({ id: i, text: a[i] ?? '', sub: i, tone: i < a.length ? 'done' : range && i >= range[0] && i <= range[1] ? 'candidate' : undefined })),
      },
    ],
  })

  yield show('open', 'Semua a mulai dari 0. Update tidak dikerjakan pada a, melainkan dicatat di d.')
  for (const u of updates) {
    const [l, r, v] = u
    d[l] += v
    yield {
      ...show('open', `Tambah ${v} pada a[${l}] sampai a[${r}]: d[${l}] ${signed(v)}. Mulai indeks ${l}, semuanya naik ${v}.`, l, u),
      ask: ask(`Kenaikan ini harus berhenti setelah indeks ${r}. Entri d mana yang dikurangi ${v}?`, `d[${r + 1}]`, [`d[${r}]`, `d[${l}]`, `d[${n}]`], `a[${r}] masih ikut naik. Yang pertama tidak ikut adalah indeks ${r + 1}.`),
    }
    d[r + 1] -= v
    yield show('close', `d[${r + 1}] dikurangi ${v}, jadi kenaikannya berhenti. Dua perubahan, berapa pun panjang rentangnya.`, r + 1, u)
  }
  for (let i = 0; i < n; i++) {
    a.push((a[i - 1] ?? 0) + d[i])
    yield {
      ...show('sum', i ? `a[${i}] = a[${i - 1}] + d[${i}] = ${a[i - 1]} + ${term(d[i])} = ${a[i]}.` : `Sekarang jumlahkan d dari kiri. a[0] = d[0] = ${a[0]}.`, i),
      ask: i === 0 && n > 1 ? ask('Berapa a[1]?', a[0] + d[1], [d[1], a[0], a[0] + d[1] + (d[2] || 1)], `a[1] = a[0] + d[1] = ${a[0]} + ${term(d[1])}.`) : undefined,
    }
  }
  yield show('end', `Selesai: ${updates.length} update dan satu kali jalan, bukan ${updates.reduce((s, [l, r]) => s + r - l + 1, 0)} penambahan satu per satu.`)
  return a
}
