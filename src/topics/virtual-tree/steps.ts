/** Virtual tree: only the chosen nodes and the LCAs of neighbours in DFS order survive. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** `parents[i]` is the parent of node i + 2. Returns how many nodes the virtual tree has. */
export function* virtualTree(parents: number[], chosen: number[]): Generator<Step, number> {
  const n = parents.length + 1
  const up = (v: number) => (v === 1 ? null : parents[v - 2])
  const ids = Array.from({ length: n }, (_, i) => i + 1)
  const enter = new Map<number, number>()
  const visit = (u: number) => {
    enter.set(u, enter.size)
    for (const v of ids) if (up(v) === u) visit(v)
  }
  visit(1)
  const above = (v: number): number[] => (up(v) === null ? [v] : [v, ...above(up(v)!)])
  const lca = (a: number, b: number) => above(a).find((v) => above(b).includes(v))!
  const early = (a: number, b: number) => enter.get(a)! - enter.get(b)!

  const keys = new Set(chosen)
  let row = [...chosen]
  const link = new Map<number, number | null>()

  /** `now` is orange. Chosen nodes are yellow, nodes of the finished tree blue. */
  const show = (line: string, note: string, now: number[] = [], cells: [id: string, node: number][] = row.map((v) => [`${v}`, v])): Step => {
    const tone = (v: number): Tone | undefined => (now.includes(v) ? 'active' : link.has(v) ? 'done' : keys.has(v) ? 'candidate' : undefined)
    return {
      line,
      note,
      panels: [
        { kind: 'tree', label: 'Tree asli. Di bawah simpul: urutan DFS', nodes: ids.map((v) => ({ id: v, parent: up(v), text: v, sub: String(enter.get(v)), tone: tone(v) })) },
        { kind: 'array', label: 'Daftar simpul', slots: 2 * chosen.length - 1, cells: cells.map(([id, v]) => ({ id, text: v, sub: enter.get(v), tone: tone(v) })) },
        { kind: 'tree', label: 'Virtual tree', slots: chosen.length, nodes: [...link].map(([v, p]) => ({ id: v, parent: p, text: v, tone: tone(v) })) },
      ],
    }
  }

  yield show('sort', `Hanya ${chosen.length} simpul yang penting. Kita ingin tree kecil yang tetap menyimpan hubungan di antara mereka.`)
  row.sort(early)
  yield show('sort', 'Urutkan menurut urutan DFS. Simpul yang berdekatan di tree menjadi berdekatan di daftar.')

  const k = row.length
  const cells: [string, number][] = row.map((v) => [`${v}`, v])
  for (let i = 0; i + 1 < k; i++) {
    const [a, b] = [row[i], row[i + 1]]
    const c = lca(a, b)
    yield {
      ...show('lca', `Pasangan bersebelahan: ${a} dan ${b}. Di simpul mana jalur keduanya bertemu?`, [a, b], cells),
      ask: ask(
        `Apa LCA dari ${a} dan ${b}?`,
        c,
        [up(c) ?? 1, a, b, up(a) ?? 1, up(b) ?? 1],
        c === a || c === b ? `${c} sendiri adalah leluhur yang satunya.` : `Naik dari keduanya, simpul pertama yang sama adalah ${c}.`,
      ),
    }
    cells.push([`lca${i}`, c])
    yield show('lca', `LCA dari ${a} dan ${b} adalah ${c}. Tambahkan ke daftar.`, [c], cells)
  }
  row = [...new Set(cells.map(([, v]) => v))].sort(early)
  yield show('unique', `Urutkan lagi dan buang yang kembar. Tersisa ${row.length} simpul.`)

  link.set(row[0], null)
  yield show('link', `${row[0]} paling awal di urutan DFS, jadi ia akarnya.`, [row[0]])
  for (let i = 1; i < row.length; i++) {
    const [a, b] = [row[i - 1], row[i]]
    const p = lca(a, b)
    const before = show('link', `Pasang ${b}. Induknya adalah LCA dari ${a} dan ${b}, tetangga di kirinya.`, [b])
    link.set(b, p)
    yield {
      ...before,
      ask: ask(`Siapa induk ${b} di virtual tree?`, p, [a, up(b)!, row[0], ...row.slice(0, i)], p === a ? `${a} leluhur ${b}, dan tidak ada simpul terpilih di antaranya.` : `${a} ada di cabang lain. Keduanya bertemu di ${p}, dan simpul itu sudah ada di daftar.`),
    }
    yield show('link', `${b} menjadi anak ${p}.`, [b])
  }
  yield show('end', `Dari ${n} simpul tersisa ${row.length}. Semua percabangan yang penting masih ada.`)
  return row.length
}
