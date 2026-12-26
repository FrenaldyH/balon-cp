/** Distribution of the number of heads, one coin at a time, and then its average. */
import { ask } from '../../engine/run.ts'
import { table } from '../../engine/table.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** At most three decimals, without zeros at the end. */
export const short = (x: number) => String(Number(x.toFixed(3)))

/** `percent[i]` is the chance of heads for coin i. Returns the expected number of heads. */
export function* headCount(percent: number[]): Generator<Step, number> {
  const p = percent.map((v) => v / 100)
  const n = p.length
  const dist = [[1]]
  const total = Array.from({ length: n + 1 }, (_, i) => i)

  const show = (line: string, note: string, tone: (r: number, c: number) => Tone | undefined, coin = -1): Step => ({
    line,
    note,
    panels: [
      { kind: 'array', label: 'Peluang muka tiap koin', cells: p.map((v, i) => ({ id: i, text: short(v), sub: i + 1, tone: i === coin ? 'active' : undefined })) },
      table('Peluang tepat sekian muka (kolom) setelah sekian koin (baris)', '', total, total, (r, c) => (dist[r]?.[c] === undefined ? '' : short(dist[r][c])), tone),
    ],
  })

  yield show('init', 'Sebelum ada koin, banyaknya muka pasti 0: peluangnya 1.', (r) => (r ? undefined : 'done'))
  for (const [i, q] of p.entries()) {
    const old = dist[i]
    const next = Array.from({ length: i + 2 }, (_, j) => (old[j] ?? 0) * (1 - q) + (old[j - 1] ?? 0) * q)
    // Column 1 always exists, and from the second coin on it has two sources.
    const j = 1
    const [stay, more] = [old[j] ?? 0, old[j - 1]]
    yield {
      ...show('tails', `Koin ${i + 1}, peluang muka ${short(q)}. Untuk tepat ${j} muka: koin ini belakang dan sudah ada ${j}, atau koin ini muka dan baru ada ${j - 1}.`, (r, c) => (r === i + 1 && c === j ? 'active' : r === i && (c === j || c === j - 1) ? 'candidate' : undefined), i),
      ask: ask(`Berapa peluang tepat ${j} muka setelah ${i + 1} koin?`, short(next[j]), [more * q, stay * (1 - q), stay * q + more * (1 - q), stay + more].map(short), `${short(stay)} × ${short(1 - q)} + ${short(more)} × ${short(q)} = ${short(next[j])}.`),
    }
    dist.push(next)
    yield show('heads', `Isi seluruh baris dengan cara yang sama. Jumlah satu baris selalu 1.`, (r, c) => (r === i + 1 ? (c === j ? 'active' : 'candidate') : undefined), i)
  }
  yield show('end', `Baris terakhir adalah peluang untuk tiap banyaknya muka dari ${n} koin.`, (r) => (r === n ? 'done' : undefined))
  const mean = percent.reduce((s, v) => s + v, 0) / 100
  yield show('mean', `Harapan = tiap banyaknya muka × peluangnya, dijumlahkan: ${short(mean)}. Sama persis dengan ${p.map(short).join(' + ')}, tanpa tabel sama sekali.`, (r) => (r === n ? 'done' : undefined))
  return mean
}
