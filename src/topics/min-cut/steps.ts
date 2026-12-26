/** Minimum cut: fill the network, see how far s still gets, and cut at that border. */
import { drawFlow, Net, nodeName, route } from '../../engine/flow.ts'
import type { WeightedEdge } from '../../engine/graph.ts'
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Directed graph with nodes 1..n, s = 1 and t = n. Returns the edges of the cut. */
export function* minCut(n: number, edges: WeightedEdge[]): Generator<Step, WeightedEdge[]> {
  const net = new Net(n)
  for (const [a, b, c] of edges) net.add(a, b, c)
  let flow = 0
  const near = new Set<number>()

  const show = (line: string, note: string, path: number[] = [], hot = 0): Step => {
    const nodeTone = (v: number): Tone | undefined => (v === hot ? 'active' : near.has(v) ? 'done' : undefined)
    return {
      line,
      note,
      panels: [
        drawFlow(`Tiap sisi = aliran/kapasitas. Total aliran ${flow}`, n, edges, net, (k, used) => `${used}/${edges[k][2]}`, {
          path,
          nodeTone: near.size ? nodeTone : undefined,
          edgeTone: line === 'end' ? (k) => (near.has(edges[k][0]) && !near.has(edges[k][1]) ? 'active' : undefined) : undefined,
        }),
      ],
    }
  }

  yield show('start', 'Tutup beberapa pipa supaya s tidak bisa mencapai t, dengan total kapasitas sekecil mungkin. Mulai dengan mengisi pipa sepenuh-penuhnya.')
  for (let path = net.path(net.reach(1), n); path; path = net.path(net.reach(1), n)) {
    const got = net.push(path)
    flow += got
    yield show('push', `Kirim ${got} lewat ${route(net, path, n)}. Total ${flow}. Potongan apa pun harus menahan semua aliran ini, jadi harganya paling sedikit ${flow}.`, path)
  }

  const via = net.reach(1)
  const list = (vs: Iterable<number>) => [...vs].sort((a, b) => a - b).map((v) => nodeName(v, n)).join(', ')
  const all = Array.from({ length: n - 1 }, (_, i) => i + 1)
  near.add(1)
  yield {
    ...show('reach', 'Aliran sudah maksimum: tidak ada jalur ke t. Sekarang telusuri dari s, hanya lewat pipa yang masih punya sisa.', [], 1),
    ask: ask(
      'Simpul mana saja yang masih terjangkau dari s? Pipa penuh tidak bisa dilewati, tetapi pipa yang terisi bisa dilewati mundur.',
      list(via.keys()),
      [list([1]), list(all), list(all.filter((v) => v === 1 || !via.has(v))), list([...via.keys()].slice(0, -1))],
      `Sisi s berisi ${list(via.keys())}. Sisanya hanya bisa dicapai lewat pipa yang sudah penuh.`,
    ),
  }
  for (const [v, i] of via) {
    if (i < 0) continue
    near.add(v)
    const u = nodeName(net.to[i ^ 1], n)
    yield show('reach', i % 2 ? `Dari ${u} mundur ke ${v}: pipa ${v} → ${u} terisi ${net.cap[i]}, jadi alirannya bisa ditarik kembali.` : `Dari ${u} ke ${v}: masih ada sisa ${net.cap[i]}.`, [], v)
  }

  const cut = edges.filter(([a, b]) => near.has(a) && !near.has(b))
  const name = (es: number[][]) => es.map(([a, b]) => `${nodeName(a, n)} → ${nodeName(b, n)}`).join(', ')
  const full = edges.filter((_, k) => net.cap[2 * k] === 0)
  yield {
    ...show('side', `Biru = sisi s. Semua pipa dari biru ke luar pasti penuh, karena jika tidak, ujungnya ikut biru.`),
    ask: ask(
      'Pipa mana yang ditutup?',
      name(cut) || 'Tidak perlu ada',
      [name(full), name(edges.filter(([a]) => a === 1)), name(edges.filter(([, b]) => b === n))].filter(Boolean),
      full.length > cut.length ? 'Hanya yang menyeberang dari biru ke luar. Pipa penuh yang kedua ujungnya di sisi yang sama tidak perlu ditutup.' : 'Yang menyeberang dari biru ke luar.',
    ),
  }
  yield show(
    'end',
    cut.length ? `Tutup ${name(cut)}: ${cut.map((e) => e[2]).join(' + ')}${cut.length > 1 ? ` = ${flow}` : ''}. Sama dengan aliran maksimum, jadi tidak mungkin ada yang lebih murah.` : 'Dari awal s memang tidak bisa mencapai t, jadi harganya 0.',
  )
  return cut
}
