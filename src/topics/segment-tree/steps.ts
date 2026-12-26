/** Bottom-up segment tree for sums. The length is a power of two, so the picture is a full tree. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Runs: build, query [l, r), set a[p] = v, query again. Returns both sums. */
export function* segmentTree(a: number[], [l, r]: [number, number], [p, v]: [number, number]): Generator<Step, [number, number]> {
  const n = a.length
  const t: (number | '')[] = Array.from({ length: 2 * n }, () => '')
  const ids = Array.from({ length: 2 * n - 1 }, (_, i) => i + 1)
  /** Range of the array that node i covers, for example "2-3". */
  const covers = (i: number) => {
    let [lo, hi] = [i, i]
    while (lo < n) [lo, hi] = [2 * lo, 2 * hi + 1]
    return lo === hi ? `a[${lo - n}]` : `${lo - n}-${hi - n}`
  }

  const show = (line: string, note: string, tone: (i: number) => Tone | undefined = () => undefined, label = 'Tiap simpul = jumlah rentangnya'): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'tree',
        label,
        nodes: ids.map((i) => ({ id: i, parent: i === 1 ? null : i >> 1, text: t[i], sub: covers(i), tone: tone(i) })),
      },
    ],
  })

  a.forEach((x, i) => (t[n + i] = x))
  yield show('leaf', 'Isi array menjadi daun, di baris paling bawah.', (i) => (i >= n ? 'active' : undefined))
  for (let first = n / 2; first >= 1; first /= 2) {
    for (let i = first; i < 2 * first; i++) t[i] = Number(t[2 * i]) + Number(t[2 * i + 1])
    yield show('build', first > 1 ? 'Tiap induk menjumlahkan dua anaknya.' : `Akar menyimpan jumlah seluruh array: ${t[1]}.`, (i) =>
      i >= first && i < 2 * first ? 'active' : i >= 2 * first && i < 4 * first ? 'candidate' : undefined,
    )
  }

  /** One range query. Blue nodes are the pieces that were added. */
  function* query(): Generator<Step, number> {
    let sum = 0
    const taken: number[] = []
    let [x, y] = [l + n, r + n]
    const label = () => `Jumlah a[${l}..${r - 1}] sejauh ini: ${sum}`
    const tone = (i: number): Tone | undefined => (taken.includes(i) ? 'done' : i >= x && i < y ? 'candidate' : undefined)
    yield show('range', `Hitung jumlah a[${l}] sampai a[${r - 1}]. Mulai dari daun, lalu naik.`, tone, label())
    while (x < y) {
      const whole = x % 2 === 0 && y % 2 === 0
      // A left child is still taken by itself when it is the only node left in the range.
      const now = x % 2 === 1 || y === x + 1
      yield {
        ...show('range', `Di baris ini, simpul kuning tepat menutup sisa rentang.`, tone, label()),
        // The root has no parent, so there is nothing to choose.
        ask: x === 1 ? undefined : ask(
          `Simpul paling kiri dari sisa rentang menutup ${covers(x)}. Dipakai sekarang, atau diwakili induknya?`,
          now ? 'Dipakai sekarang' : 'Diwakili induknya',
          [now ? 'Diwakili induknya' : 'Dipakai sekarang', 'Dibuang'],
          now
            ? `Induknya menutup ${covers(x >> 1)}, yang keluar dari rentang.`
            : 'Ia anak kiri dan pasangannya di kanan juga ada di rentang. Lebih hemat memakai induknya di baris atas.',
        ),
      }
      if (x % 2) {
        sum += Number(t[x])
        taken.push(x++)
        yield show('left', `Ujung kiri adalah anak kanan: ambil ${t[x - 1]} (${covers(x - 1)}).`, tone, label())
      }
      if (y % 2) {
        sum += Number(t[--y])
        taken.push(y)
        yield show('right', `Ujung kanan menyisakan anak kiri: ambil ${t[y]} (${covers(y)}).`, tone, label())
      }
      x >>= 1
      y >>= 1
      if (x < y) {
        yield show('range', whole ? 'Kedua ujung pas dengan batas induk. Naik satu baris.' : 'Sisanya pas dengan batas induk. Naik satu baris.', tone, label())
      }
    }
    yield show('sum', `Rentang tertutup oleh ${taken.length} simpul saja. Jumlahnya ${sum}.`, tone, label())
    return sum
  }

  const before = yield* query()
  let i = p + n
  t[i] = v
  yield show('set', `Ubah a[${p}] menjadi ${v}. Hanya leluhurnya yang perlu dihitung ulang.`, (k) => (k === i ? 'active' : undefined))
  while ((i >>= 1)) {
    t[i] = Number(t[2 * i]) + Number(t[2 * i + 1])
    yield show('up', `Hitung ulang ${covers(i)}: ${t[2 * i]} + ${t[2 * i + 1]} = ${t[i]}.`, (k) =>
      k === i ? 'active' : k >> 1 === i ? 'candidate' : undefined,
    )
  }
  const after = yield* query()
  return [before, after]
}
