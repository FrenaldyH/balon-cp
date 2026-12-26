/** Counts numbers up to N whose digit sum is divisible by D, one digit position at a time. */
import { ask } from '../../engine/run.ts'
import { table } from '../../engine/table.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Returns how many numbers from 1 to N qualify. */
export function* countMultiples(N: string, D: number): Generator<Step, number> {
  const digits = [...N].map(Number)
  const rests = Array.from({ length: D }, (_, r) => r)
  /** Row i: free prefixes of i digits, by remainder. */
  const rows: number[][] = [rests.map(() => 0)]
  let tight = 0

  /** `at` is the digit position, `hot` the remainders whose counts just changed. */
  const show = (line: string, note: string, at: number, hot: number[] = [], done = false): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'array',
        label: `Batas N. Awalan yang masih sama dengan N bersisa ${tight}`,
        slots: digits.length,
        cells: digits.map((d, i) => ({ id: i, text: d, tone: i === at ? 'active' : i < at ? 'done' : undefined })),
      },
      table(`Banyak awalan yang sudah lebih kecil dari N, menurut jumlah digit mod ${D}`, 'sisa', rests, ['mulai', ...digits.map((_, i) => `${i + 1} digit`)], (r, c) => rows[r]?.[c] ?? '', (r, c): Tone | undefined => {
        if (done) return r === rows.length - 1 && c === 0 ? 'done' : undefined
        return r === at + 1 && hot.includes(c) ? 'active' : r === at && line === 'loose' ? 'candidate' : undefined
      }),
    ],
  })

  yield show('init', 'Belum ada digit. Satu-satunya awalan masih sama dengan N, dan jumlah digitnya 0.', -1)
  for (const [i, x] of digits.entries()) {
    const old = rows[i]
    const total = old.reduce((s, v) => s + v, 0)
    const next = rests.map(() => 0)
    rows.push(next)
    if (total) {
      for (const r of rests) for (let d = 0; d <= 9; d++) next[(r + d) % D] += old[r]
      yield show('loose', `Awalan yang sudah lebih kecil bebas memilih 0 sampai 9: ${total} awalan menjadi ${total * 10}.`, i, rests)
    }
    yield {
      ...show('digit', `Sekarang awalan yang masih sama dengan N. Digit N di sini ${x}.`, i),
      ask: ask(
        `Berapa pilihan digit yang membuat awalan ini menjadi lebih kecil dari N?`,
        x,
        [x + 1, 10, 9 - x],
        x ? `Digit 0 sampai ${x - 1}: ada ${x}. Digit ${x} sendiri membuatnya tetap sama dengan N.` : 'Tidak ada digit yang lebih kecil dari 0, jadi awalannya tetap sama dengan N.',
      ),
    }
    const reached = Array.from({ length: x }, (_, d) => (tight + d) % D)
    for (const r of reached) next[r]++
    yield show('leave', x ? `Memilih ${x === 1 ? '0' : `0 sampai ${x - 1}`} membuatnya lebih kecil. ${x} awalan baru pindah ke tabel.` : 'Digit N adalah 0, jadi tidak ada pilihan yang lebih kecil.', i, [...new Set(reached)])
    const before = tight
    tight = (tight + x) % D
    yield show('stay', `Memilih ${x} membuatnya tetap sama dengan N. Sisanya (${before} + ${x}) mod ${D} = ${tight}.`, i)
  }
  const loose = rows[digits.length][0]
  const answer = loose + (tight === 0 ? 1 : 0) - 1
  yield show('end', `Sisa 0: ${loose} dari tabel${tight === 0 ? ', ditambah N sendiri' : ''}, dikurangi bilangan 0. Jawabannya ${answer}.`, digits.length, [], true)
  return answer
}
