/** Builds the block-cut tree with one depth first search, then reads a question from it. */
import { neighbours, type Edge } from '../../engine/graph.ts'
import { ellipse } from '../../engine/layout.ts'
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Connected graph with nodes 1..n. Returns the nodes that every route from a to b must visit. */
export function* mustPass(n: number, edges: Edge[], a: number, b: number): Generator<Step, number[]> {
  const ids = Array.from({ length: n }, (_, i) => i + 1)
  const pos = ellipse(ids)
  const adj = neighbours(n, edges)
  const tin = new Map<number, number>()
  const low = new Map<number, number>()
  const stack: number[] = []
  /** Block k: its top vertex first, then the others. In the tree it is node n + k + 1. */
  const blocks: number[][] = []
  const block = (k: number) => String.fromCharCode(65 + k)

  /** `hot` vertices are orange. `path` holds tree nodes, for the question at the end. */
  const show = (line: string, note: string, hot: number[] = [], path: number[] = []): Step => {
    const tone = (v: number): Tone | undefined => (hot.includes(v) ? 'active' : path.includes(v) ? 'candidate' : stack.includes(v) ? 'candidate' : undefined)
    const parent = new Map(blocks.flatMap((vs, k) => [[n + k + 1, vs[0]], ...vs.slice(1).map((v) => [v, n + k + 1])] as [number, number][]))
    const inTree = ids.filter((v) => blocks.some((vs) => vs.includes(v)))
    return {
      line,
      note,
      panels: [
        {
          kind: 'graph',
          label: 'Angka kecil = waktu masuk / low',
          nodes: ids.map((v) => ({ id: v, ...pos.get(v)!, text: String(v), tone: tone(v), sub: tin.has(v) ? `${tin.get(v)}/${low.get(v)}` : undefined })),
          edges: edges.map(([from, to]) => {
            const inside = blocks.some((vs) => vs.includes(from) && vs.includes(to))
            return { from, to, tone: hot.includes(from) && hot.includes(to) && line !== 'end' ? 'active' : inside ? 'done' : undefined }
          }),
        },
        { kind: 'array', label: 'Tumpukan simpul yang bloknya belum ditutup', slots: n, cells: stack.map((v) => ({ id: v, text: v, tone: tone(v) })) },
        {
          kind: 'tree',
          label: 'Block-cut tree. Huruf = blok, angka = simpul graf',
          slots: n,
          nodes: [
            ...(inTree.length ? inTree : [1]).map((v) => ({ id: v, parent: parent.get(v) ?? null, text: v, tone: path.length ? tone(v) : hot.includes(v) ? ('active' as const) : undefined })),
            ...blocks.map((_, k) => ({ id: n + k + 1, parent: parent.get(n + k + 1)!, text: block(k), tone: path.includes(n + k + 1) ? ('candidate' as const) : ('done' as const) })),
          ],
        },
      ],
    }
  }

  function* visit(u: number, up: number): Generator<Step> {
    tin.set(u, tin.size + 1)
    low.set(u, tin.get(u)!)
    stack.push(u)
    yield show('enter', `Masuk ke ${u}, waktu ${tin.get(u)}, dan letakkan di tumpukan.`, [u])
    for (const v of adj[u]) {
      if (tin.has(v)) {
        if (v === up || tin.get(v)! > tin.get(u)!) continue
        low.set(u, Math.min(low.get(u)!, tin.get(v)!))
        yield show('back', `Sisi ${u}-${v} kembali ke atas, jadi low ${u} = ${low.get(u)}.`, [u, v])
        continue
      }
      yield* visit(v, u)
      low.set(u, Math.min(low.get(u)!, low.get(v)!))
      if (low.get(v)! < tin.get(u)!) {
        yield show('open', `Kembali ke ${u}. Low ${v} = ${low.get(v)}, lebih awal dari ${u} (${tin.get(u)}): bagian bawah masih bisa naik melewati ${u}. Bloknya belum selesai.`, [u])
        continue
      }
      const inside = stack.slice(stack.indexOf(v))
      const text = (list: number[]) => [...list].sort((x, y) => x - y).join(', ')
      yield {
        ...show('close', `Kembali ke ${u}. Low ${v} = ${low.get(v)}, tidak lebih awal dari ${u} (${tin.get(u)}): dari ${v} ke bawah, semua jalan ke luar lewat ${u}.`, [u]),
        ask: ask(
          `Satu blok ditutup di ${u}. Simpul mana saja isinya?`,
          text([u, ...inside]),
          [text(inside), text(stack), text([u, v])],
          `Semua yang ada di tumpukan mulai dari ${v}, ditambah ${u} sendiri. ${u} tetap di tumpukan karena bisa menjadi anggota blok lain.`,
        ),
      }
      stack.splice(stack.indexOf(v))
      blocks.push([u, ...inside])
      yield show('close', `Blok ${block(blocks.length - 1)} = ${text([u, ...inside])}. Di tree, ia menggantung di ${u}.`, [u, ...inside])
    }
  }
  yield* visit(1, 0)
  stack.length = 0

  // The route between a and b in the tree, found by climbing from both ends.
  const parent = new Map(blocks.flatMap((vs, k) => [[n + k + 1, vs[0]], ...vs.slice(1).map((v) => [v, n + k + 1])] as [number, number][]))
  const climb = (v: number) => {
    const list = [v]
    while (parent.has(list[list.length - 1])) list.push(parent.get(list[list.length - 1])!)
    return list
  }
  const [left, right] = [climb(a), climb(b)]
  const top = left.find((v) => right.includes(v))!
  const path = [...left.slice(0, left.indexOf(top) + 1), ...right.slice(0, right.indexOf(top)).reverse()]
  const middle = path.filter((v) => v <= n && v !== a && v !== b)
  yield {
    ...show('walk', `Pertanyaan: dari ${a} ke ${b}, simpul mana yang tidak mungkin dihindari? Di tree, jalannya hanya satu: ${path.map((v) => (v > n ? block(v - n - 1) : v)).join(' → ')}.`, [a, b], path),
    ask: ask(
      `Jalan di tree: ${path.map((v) => (v > n ? block(v - n - 1) : v)).join(' → ')}. Simpul mana yang wajib dilewati, selain ${a} dan ${b}?`,
      middle.join(', ') || 'Tidak ada',
      ['Tidak ada', ids.filter((v) => v !== a && v !== b && !middle.includes(v)).join(', '), ids.filter((v) => v !== a && v !== b).join(', ')].filter(Boolean),
      'Angka di jalan itu wajib dilewati. Di dalam satu blok selalu ada dua jalan yang berbeda, jadi simpul lainnya bisa dihindari.',
    ),
  }
  yield show('end', middle.length ? `Wajib lewat ${middle.join(', ')}. Simpul lain bisa dihindari, karena di dalam satu blok selalu ada jalan memutar.` : `Tidak ada yang wajib dilewati: ${a} dan ${b} berada di blok yang sama.`, middle, path)
  return middle
}
