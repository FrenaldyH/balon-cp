/** Inclusion-exclusion on the multiples of a few numbers: every number ends up counted exactly once. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)

/** How many numbers from 1 to n are divisible by at least one of d? */
export function* divisibleByAny(n: number, d: number[]): Generator<Step, number> {
  const k = d.length
  /** How often each number is counted so far. */
  const times = Array.from({ length: n + 1 }, () => 0)
  const terms: { pick: number; text: string; lcm: number }[] = []
  let total = 0

  const show = (line: string, note: string, now: (v: number) => boolean = () => false): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'grid',
        label: 'Biru: terhitung tepat sekali. Kuning: terhitung lebih atau kurang',
        cols: 6,
        cells: Array.from({ length: n }, (_, i) => i + 1).map((v) => ({
          id: v,
          text: v,
          tone: (now(v) ? 'active' : times[v] === 1 ? 'done' : d.some((x) => v % x === 0) && terms.length ? 'candidate' : undefined) as Tone | undefined,
        })),
      },
      { kind: 'array', label: `Suku (di bawahnya: kelipatan berapa). Total ${total}`, slots: 2 ** k - 1, cells: terms.map((t, i) => ({ id: t.pick, text: t.text, sub: t.lcm, tone: i === terms.length - 1 ? 'active' : undefined })) },
    ],
  })

  yield show('start', `Bilangan 1 sampai ${n} yang habis dibagi ${d.join(' atau ')}. Menjumlah per pembagi saja akan menghitung sebagian dua kali.`)
  for (let pick = 1; pick < 1 << k; pick++) {
    const chosen = d.filter((_, i) => (pick >> i) & 1)
    const lcm = chosen.reduce((l, x) => (l / gcd(l, x)) * x, 1)
    const count = Math.floor(n / lcm)
    const plus = chosen.length % 2 === 1
    const hit = (v: number) => v % lcm === 0
    const name = chosen.length > 1 ? `${chosen.join(' dan ')} sekaligus, yaitu kelipatan ${lcm}` : `${lcm}`
    yield {
      ...show('count', `Habis dibagi ${name}: ada ${count}.`, hit),
      ask: ask(
        `Ada ${count} bilangan yang habis dibagi ${chosen.join(' dan ')}. Bagaimana suku ini dihitung?`,
        `${plus ? 'Ditambah' : 'Dikurangi'} ${count}`,
        [`Ditambah ${count}`, `Dikurangi ${count}`, 'Diabaikan'],
        plus
          ? chosen.length > 1
            ? 'Tiga pembagi, banyaknya ganjil: ditambahkan, karena pengurangan sebelumnya membuangnya terlalu banyak.'
            : 'Satu pembagi, banyaknya ganjil: ditambahkan.'
          : 'Dua pembagi, banyaknya genap: dikurangkan, karena bilangan ini sudah terhitung di kedua suku sebelumnya.',
      ),
    }
    total += plus ? count : -count
    for (let v = lcm; v <= n; v += lcm) times[v] += plus ? 1 : -1
    terms.push({ pick, text: `${plus ? '+' : '−'}${count}`, lcm })
    yield show('add', `${plus ? 'Tambah' : 'Kurangi'} ${count}. Total sekarang ${total}.`)
  }
  yield show('end', `Selesai: ${total}. Setiap kelipatan terhitung tepat sekali.`)
  return total
}
