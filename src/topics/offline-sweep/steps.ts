/** Offline sweep: queries wait at their right end, and only the latest copy of each value is marked. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Number of different values in a[l..r] for each query, in input order. */
export function* distinctBySweep(a: number[], queries: number[][]): Generator<Step, number[]> {
  const marked = a.map(() => 0)
  const answers = queries.map(() => -1)
  const last = new Map<number, number>()
  const order = queries.map((_, i) => i).sort((x, y) => queries[x][1] - queries[y][1])

  /** `at` is where the sweep stands. */
  const show = (line: string, note: string, at: number, query = -1, dropped = -1): Step => {
    const inside = (i: number) => query >= 0 && i >= queries[query][0] && i <= at
    const tone = (i: number): Tone | undefined => (i === dropped ? 'discard' : query >= 0 ? (inside(i) ? (marked[i] ? 'done' : 'candidate') : undefined) : i === at ? 'active' : undefined)
    return {
      line,
      note,
      panels: [
        { kind: 'array', label: 'Array a, disapu dari kiri', cells: a.map((v, i) => ({ id: i, text: v, sub: i, tone: tone(i) })) },
        { kind: 'array', label: 'Tanda: 1 di kemunculan terakhir tiap nilai', cells: marked.map((v, i) => ({ id: i, text: i <= at ? v : '', sub: i, tone: tone(i) })) },
        {
          kind: 'table',
          label: 'Query, diurutkan menurut r',
          corner: 'Query',
          columns: ['l', 'r', 'jawab'],
          rows: order.map((i) => ({ head: `#${i + 1}`, cells: [...queries[i], answers[i] < 0 ? '' : answers[i]].map((v, c) => ({ id: c, text: v, tone: i === query ? 'active' : answers[i] >= 0 ? 'done' : undefined })) })),
        },
      ],
    }
  }

  yield show('group', 'Tiap query menunggu di ujung kanannya. Garis sapu berjalan dari kiri, dan query dijawab saat garis tiba di r.', -1)
  for (let r = 0; r < a.length; r++) {
    const old = last.get(a[r])
    if (old !== undefined) {
      marked[old] = 0
      yield show('unmark', `a[${r}] = ${a[r]} pernah muncul di ${old}. Tanda lama dihapus, supaya nilai ${a[r]} tidak dihitung dua kali.`, r, -1, old)
    }
    last.set(a[r], r)
    marked[r] = 1
    yield show('mark', `Tandai indeks ${r} sebagai kemunculan terakhir dari ${a[r]}.`, r)
    for (const i of order.filter((k) => queries[k][1] === r)) {
      const l = queries[i][0]
      const count = marked.slice(l, r + 1).reduce((s, v) => s + v, 0)
      const all = marked.reduce((s, v) => s + v, 0)
      yield {
        ...show('answer', `Query #${i + 1} berakhir di ${r}. Lihat tanda dari ${l} sampai ${r}.`, r, i),
        ask: ask(
          `Query #${i + 1}: ${l} sampai ${r}. Berapa nilai yang berbeda?`,
          count,
          [r - l + 1, all, count + 1, Math.max(1, count - 1)],
          `Tiap nilai di rentang punya tepat satu tanda di dalamnya, yaitu di kemunculan terakhirnya. Jumlah tanda di ${l}..${r} adalah ${count}.`,
        ),
      }
      answers[i] = count
      yield show('answer', `Jumlah tandanya ${count}: itulah banyak nilai berbeda. Fenwick tree menghitungnya dalam O(log n).`, r, i)
    }
  }
  yield show('end', 'Selesai: satu kali sapuan menjawab semua query.', a.length - 1)
  return answers
}
