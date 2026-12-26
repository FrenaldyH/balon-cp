/** Topological order by repeatedly taking a node that waits for nothing. */
import type { Edge } from '../../engine/graph.ts'
import { ellipse } from '../../engine/layout.ts'
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Directed graph with nodes 1..n. Returns the nodes that could be ordered: fewer than n means there is a cycle. */
export function* topoOrder(n: number, edges: Edge[]): Generator<Step, number[]> {
  const ids = Array.from({ length: n }, (_, i) => i + 1)
  const pos = ellipse(ids)
  const need = new Map(ids.map((v) => [v, edges.filter(([, b]) => b === v).length]))
  const order: number[] = []
  let queue: number[] = []

  const show = (line: string, note: string, now = -1, counted = true): Step => {
    const tone = (v: number): Tone | undefined => (v === now ? 'active' : order.includes(v) ? 'done' : queue.includes(v) ? 'candidate' : undefined)
    return {
      line,
      note,
      panels: [
        {
          kind: 'graph',
          label: 'Angka di luar simpul = banyak panah masuk yang belum selesai',
          directed: true,
          nodes: ids.map((v) => ({ id: v, ...pos.get(v)!, text: String(v), sub: counted ? String(need.get(v)) : undefined, tone: tone(v) })),
          edges: edges.map(([a, b]) => ({ from: a, to: b, tone: a === now ? 'active' : order.includes(a) ? 'discard' : undefined })),
        },
        { kind: 'array', label: 'Queue: simpul yang tidak menunggu siapa pun', slots: n, cells: queue.map((v) => ({ id: v, text: v, tone: 'candidate' })) },
        { kind: 'array', label: 'Urutan', slots: n, cells: order.map((v) => ({ id: v, text: v, tone: v === now ? 'active' : 'done' })) },
      ],
    }
  }

  yield show('count', 'Panah u → v berarti u harus sebelum v. Hitung dulu panah yang masuk ke tiap simpul.')
  queue = ids.filter((v) => !need.get(v))
  yield show('start', queue.length ? `Simpul tanpa panah masuk boleh dikerjakan sekarang: ${queue.join(', ')}.` : 'Semua simpul menunggu simpul lain, jadi tidak ada yang bisa dimulai.')
  while (queue.length) {
    const u = queue[0]
    queue = queue.slice(1)
    order.push(u)
    const out = edges.filter(([a]) => a === u).map(([, b]) => b).sort((x, y) => x - y)
    const free = out.filter((v) => need.get(v) === 1)
    const text = (list: number[]) => (list.length ? `Simpul ${list.join(' dan ')}` : 'Tidak ada')
    yield {
      ...show('take', out.length ? `Ambil ${u}. Panah yang keluar darinya tidak perlu ditunggu lagi.` : `Ambil ${u}. Tidak ada yang menunggunya.`, u),
      ask: out.length
        ? ask(
            `Setelah ${u} selesai, simpul mana yang baru boleh dikerjakan?`,
            text(free),
            [text(out), text(out.filter((v) => !free.includes(v))), text(out.slice(0, 1)), text([])],
            free.length ? `Panah masuk ${free.join(' dan ')} yang terakhir berasal dari ${u}.` : 'Semua tujuannya masih menunggu panah lain.',
          )
        : undefined,
    }
    if (!out.length) continue
    for (const v of out) need.set(v, need.get(v)! - 1)
    queue = [...queue, ...free]
    yield show('drop', `Kurangi hitungan ${out.join(', ')}. ${free.length ? `${free.join(' dan ')} mencapai 0, jadi masuk queue.` : 'Belum ada yang mencapai 0.'}`, u)
  }
  const stuck = n - order.length
  yield show('end', stuck ? `${stuck} simpul tidak pernah mencapai 0: mereka berada di siklus, atau menunggu siklus. Urutannya tidak ada.` : 'Semua simpul sudah diurutkan, dan tiap panah menunjuk ke kanan dalam urutan ini.')
  return order
}
