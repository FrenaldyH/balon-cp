/** 2-SAT: clauses become arrows, and the components of that graph give the answer. */
import type { Edge } from '../../engine/graph.ts'
import { ellipse } from '../../engine/layout.ts'
import { ask, collect } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'
import { scc } from '../scc/steps.ts'

/** Clauses hold two numbers each: 2 means "b", -2 means "not b". Returns the values, or null when impossible. */
export function* twoSat(n: number, clauses: number[][]): Generator<Step, boolean[] | null> {
  const vars = Array.from({ length: n }, (_, i) => i + 1)
  // Node n + v is the opposite of node v. On the ellipse they face each other.
  const node = (lit: number) => (lit > 0 ? lit : n - lit)
  const ids = [...vars, ...vars.map((v) => n + v)]
  const pos = ellipse(ids)
  const name = (lit: number) => (lit < 0 ? '¬' : '') + String.fromCharCode(96 + Math.abs(lit))
  const label = (id: number) => name(id > n ? n - id : id)
  const arrows: Edge[] = []
  let comp: number[] = []
  const value: boolean[] = []

  /** Nodes that are true or false by now. */
  const settled = (id: number): Tone | undefined => {
    const v = id > n ? id - n : id
    return value.length < v ? undefined : value[v - 1] === id <= n ? 'done' : 'discard'
  }
  const show = (line: string, note: string, hot: number[] = [], hotEdges: Edge[] = []): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'graph',
        directed: true,
        label: 'Panah = "kalau ini, maka itu". Angka kecil = kelompok SCC',
        nodes: ids.map((id) => ({ id, ...pos.get(id)!, text: label(id), sub: comp[id - 1]?.toString(), tone: hot.includes(id) ? 'active' : settled(id) })),
        edges: arrows.map(([from, to]) => ({ from, to, tone: hotEdges.some(([a, b]) => a === from && b === to) || (hot.includes(from) && hot.includes(to) && comp[from - 1] === comp[to - 1]) ? 'active' : undefined })),
      },
      {
        kind: 'array',
        label: 'Nilai variabel',
        cells: vars.map((v) => ({ id: v, text: value.length < v ? '?' : value[v - 1] ? 'ya' : 'tidak', sub: name(v), tone: hot.includes(v) || hot.includes(n + v) ? 'active' : value.length < v ? undefined : 'done' })),
      },
    ],
  })

  yield show('clause', `Cari nilai ya atau tidak untuk ${vars.map(name).join(', ')} supaya tiap syarat "ini atau itu" terpenuhi. ¬a berarti a tidak.`)
  for (const [x, y] of clauses) {
    // "x or y" is the same as "not x, so y" and "not y, so x".
    const both: Edge[] = [[node(-x), node(y)], [node(-y), node(x)]]
    const text = (list: Edge[]) => list.map(([a, b]) => `${label(a)} → ${label(b)}`).join(' dan ')
    const fresh = x === y ? both.slice(0, 1) : both
    const step = show('clause', `Syarat berikutnya: ${name(x)} atau ${name(y)}. Kalau yang satu gagal, yang lain wajib.`)
    yield {
      ...step,
      ask: ask(
        `Syarat "${name(x)} atau ${name(y)}". Panah mana yang mewakilinya?`,
        text(fresh),
        x === y ? [text([[node(x), node(-x)]])] : [text([[node(x), node(y)], [node(y), node(x)]]), text([[node(x), node(-y)], [node(y), node(-x)]])],
        x === y ? `Artinya ${name(x)} harus benar: kalau ${name(-x)} pun, dipaksa menjadi ${name(x)}.` : `Yang memaksa adalah kegagalan: ${name(-x)} memaksa ${name(y)}, dan ${name(-y)} memaksa ${name(x)}.`,
      ),
    }
    for (const [a, b] of fresh) if (!arrows.some(([p, q]) => p === a && q === b)) arrows.push([a, b])
    yield show('clause', `Pasang ${text(fresh)}.`, [], fresh)
  }

  comp = collect(scc(2 * n, arrows)).value
  const groups = Math.max(...comp)
  const big = ids.filter((id) => comp.filter((c) => c === comp[id - 1]).length > 1)
  yield show('scc', big.length ? `Cari SCC. Isi satu kelompok saling memaksa, jadi nilainya harus sama. Ada ${groups} kelompok, dinomori menurut urutan topologis.` : `Cari SCC. Semua simpul sendirian: ada ${groups} kelompok, dinomori menurut urutan topologis.`, big)
  for (const v of vars) {
    const [yes, no] = [comp[v - 1], comp[n + v - 1]]
    if (yes === no) {
      yield show('clash', `${name(v)} dan ${name(-v)} ada di kelompok ${yes}: ${name(v)} memaksa ${name(-v)}, dan sebaliknya. Tidak ada nilai yang cocok.`, ids.filter((id) => comp[id - 1] === yes))
      return null
    }
    value.push(yes > no)
    yield show('assign', `${name(v)} di kelompok ${yes}, ${name(-v)} di kelompok ${no}. Pilih yang nomornya lebih besar, karena ia tidak bisa memaksa lawannya: ${name(yes > no ? v : -v)}.`, [v, n + v])
  }
  yield show('end', `Semua syarat terpenuhi dengan ${vars.map((v) => `${name(v)} = ${value[v - 1] ? 'ya' : 'tidak'}`).join(', ')}.`)
  return value
}
