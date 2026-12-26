/** Minimum-cost maximum flow: always send through the cheapest path that is left. */
import { drawFlow, Net, nodeName, route } from '../../engine/flow.ts'
import { ask } from '../../engine/run.ts'
import type { Cell, Step } from '../../engine/types.ts'

/** Edges are "from, to, capacity, price per unit". Node 1 is s, node n is t. Returns the flow and its cost. */
export function* minCostFlow(n: number, edges: number[][]): Generator<Step, { flow: number; cost: number }> {
  const net = new Net(n)
  for (const [a, b, c, w] of edges) net.add(a, b, c, w)
  let flow = 0
  let cost = 0
  /** Every path sent so far: its price per unit and the amount. */
  const sent: { price: number; got: number }[] = []

  const show = (line: string, note: string, path: number[] = []): Step => ({
    line,
    note,
    panels: [
      drawFlow('Tiap sisi = aliran/kapasitas × harga per unit', n, edges, net, (k, used) => `${used}/${edges[k][2]} ×${edges[k][3]}`, { path }),
      {
        kind: 'array',
        label: `Harga per unit tiap jalur. Aliran ${flow}, biaya ${cost}`,
        slots: 6,
        // Only the last six paths fit on a phone.
        cells: sent.map(({ price, got }, i): Cell => ({ id: i, text: price, sub: `×${got}`, tone: line === 'push' && i === sent.length - 1 ? 'active' : 'done' })).slice(-6),
      },
    ],
  })

  yield show('start', 'Kirim sebanyak mungkin dari s ke t, dan dari semua cara mengirim sebanyak itu, pilih yang termurah.')
  while (true) {
    const { via, price } = net.cheapest(1)
    const path = net.path(via, n)
    if (!path) break
    const each = price.get(n)!
    const got = Math.min(...path.map((i) => net.cap[i]))
    const sum = path.map((i, k) => `${net.cost[i] < 0 ? '− ' : k ? '+ ' : ''}${Math.abs(net.cost[i])}`).join(' ')
    yield {
      ...show('find', `Jalur termurah sekarang ${route(net, path, n)}, harganya ${path.length > 1 ? `${sum} = ` : ''}${each} per unit.`, path),
      ask: ask(
        `Jalur ini berharga ${each} per unit, dan pipa tersempitnya tersisa ${got}. Berapa biaya yang bertambah?`,
        each * got,
        [each, each + got, Math.max(...path.map((i) => net.cap[i])) * each],
        `${got} unit × ${each} = ${each * got}.`,
      ),
    }
    const back = path.filter((i) => i % 2)
    net.push(path)
    flow += got
    cost += got * each
    sent.push({ price: each, got })
    yield show(
      'push',
      back.length
        ? `Kirim ${got}. ${back.map((i) => `Pipa ${nodeName(net.to[i], n)} → ${nodeName(net.to[i ^ 1], n)}`).join(' dan ')} dibatalkan ${got} unit, jadi uangnya kembali. Biaya menjadi ${cost}.`
        : `Kirim ${got}. Aliran ${flow}, biaya ${cost}.`,
      path,
    )
  }
  yield show('end', flow ? `Tidak ada jalur lagi. Aliran ${flow} dengan biaya ${cost}. Harga jalur tidak pernah turun: ${sent.map((p) => p.price).join(' ≤ ')}.` : 'Tidak ada jalur dari s ke t. Aliran 0, biaya 0.')
  return { flow, cost }
}
