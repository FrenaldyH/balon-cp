/** Mo's algorithm: one window slides over all queries, in an order that keeps its walk short. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Number of different values in a[l..r] for each query, in input order. */
export function* distinctByMo(a: number[], queries: number[][]): Generator<Step, number[]> {
  const b = Math.ceil(Math.sqrt(a.length))
  const block = (l: number) => Math.floor(l / b)
  const order = queries.map((_, i) => i).sort((x, y) => block(queries[x][0]) - block(queries[y][0]) || queries[x][1] - queries[y][1])
  const values = [...new Set(a)].sort((x, y) => x - y)
  const count = new Map(values.map((v) => [v, 0]))
  const answers: number[] = queries.map(() => -1)
  let [l, r, moves] = [0, -1, 0]
  const kinds = () => values.filter((v) => count.get(v)).length

  /** `at` is the element that just entered or left the window. */
  const show = (line: string, note: string, query = -1, at = -1, tone: Tone = 'active'): Step => ({
    line,
    note,
    panels: [
      { kind: 'array', label: `Jendela (kuning). Total geseran: ${moves}`, cells: a.map((v, i) => ({ id: i, text: v, sub: i, tone: i === at ? tone : i >= l && i <= r ? 'candidate' : undefined })) },
      { kind: 'array', label: 'Di bawah: nilai. Di kotak: banyaknya di jendela', slots: a.length, cells: values.map((v) => ({ id: v, text: count.get(v)!, sub: v, tone: at >= 0 && a[at] === v ? tone : undefined })) },
      {
        kind: 'table',
        label: 'Query, sesuai urutan pengerjaan',
        corner: 'Query',
        columns: ['l', 'r', 'blok l', 'jawab'],
        rows: order.map((i) => ({
          head: `#${i + 1}`,
          cells: [...queries[i], block(queries[i][0]), answers[i] < 0 ? '' : answers[i]].map((v, c) => ({ id: c, text: v, tone: i === query ? 'active' : answers[i] >= 0 ? 'done' : undefined })),
        })),
      },
    ],
  })

  yield show('sort', `Urutkan query menurut blok dari l (${b} elemen per blok), lalu menurut r. Urutan input tidak dipakai.`)
  for (const [turn, i] of order.entries()) {
    const [x, y] = queries[i]
    const walk = Math.abs(l - x) + Math.abs(r - y)
    yield {
      ...show('query', turn ? `Query #${i + 1}: ${x} sampai ${y}. Geser jendela dari ${l}..${r}.` : `Query #${i + 1}: ${x} sampai ${y}. Jendela masih kosong, mulai dari indeks 0.`, i),
      ask: turn
        ? ask(
            `Jendela sekarang ${l}..${r}. Query berikutnya ${x}..${y}. Berapa elemen yang masuk atau keluar?`,
            walk,
            [y - x + 1, walk + 1, walk + 2, Math.abs(l - x)],
            `Ujung kiri bergeser ${Math.abs(l - x)}, ujung kanan ${Math.abs(r - y)}. Isi yang sama tidak dihitung ulang.`,
          )
        : undefined,
    }
    /** Changes the count of one element, then shows it. */
    const change = (at: number, by: number, line: string): Step => {
      const v = a[at]
      count.set(v, count.get(v)! + by)
      moves++
      const c = count.get(v)!
      return by > 0
        ? show(line, `a[${at}] = ${v} masuk. ${c === 1 ? `Nilai baru: sekarang ada ${kinds()} jenis.` : `Sudah ada, tetap ${kinds()} jenis.`}`, i, at)
        : show(line, `a[${at}] = ${v} keluar. ${c === 0 ? `Itu yang terakhir: tersisa ${kinds()} jenis.` : `Masih ada yang lain, tetap ${kinds()} jenis.`}`, i, at, 'discard')
    }
    while (l > x) yield change(--l, 1, 'growleft')
    while (r < y) yield change(++r, 1, 'growright')
    while (l < x) yield change(l++, -1, 'dropleft')
    while (r > y) yield change(r--, -1, 'dropright')
    answers[i] = kinds()
    yield show('answer', `Jendela pas dengan query #${i + 1}: ada ${kinds()} nilai berbeda.`, i)
  }
  const separate = queries.reduce((s, [x, y]) => s + y - x + 1, 0)
  yield show('end', `Selesai dengan ${moves} geseran. Menghitung tiap query dari nol butuh ${separate}.`)
  return answers
}
