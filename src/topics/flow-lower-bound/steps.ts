/** Flow with lower bounds: send what is forced, repair the balance, then add as much as possible. */
import { drawFlow, Net, nodeName, route } from '../../engine/flow.ts'
import { ask } from '../../engine/run.ts'
import type { Step } from '../../engine/types.ts'

/** Edges are "from, to, least, most". Node 1 is s, node n is t. Returns the largest valid flow, or -1. */
export function* boundedFlow(n: number, edges: number[][]): Generator<Step, number> {
  const net = new Net(n + 2)
  const [S, T] = [n + 1, n + 2]
  for (const [a, b, lo, hi] of edges) net.add(a, b, hi - lo)
  const forced = new Set<number>()
  const extra = new Map<number, number>(Array.from({ length: n }, (_, i) => [i + 1, 0]))
  let loop = false
  let flow = 0

  const signed = (v: number) => (v > 0 ? `+${v}` : String(v).replace('-', '−'))
  const show = (line: string, note: string, path: number[] = [], hot: number[] = []): Step => ({
    line,
    note,
    panels: [
      drawFlow(
        'Tiap sisi = aliran (paling sedikit - paling banyak). Angka di luar simpul = saldo',
        n,
        // The way back from t to s is drawn only while it exists.
        loop ? [...edges, [n, 1]] : edges,
        net,
        (k, used) => (k < edges.length ? `${used + (forced.has(k) ? edges[k][2] : 0)} (${edges[k][2]}-${edges[k][3]})` : String(used)),
        {
          path,
          sub: (v) => (line === 'more' || line === 'end' ? undefined : signed(extra.get(v)!)),
          nodeTone: (v) => (path.some((i) => net.to[i] === v || net.to[i ^ 1] === v) || hot.includes(v) ? 'active' : undefined),
          edgeTone: (k) => (path.includes(2 * k) || path.includes(2 * k + 1) || (hot.length && edges[k]?.[0] === hot[0] && edges[k]?.[1] === hot[1]) ? 'active' : k === edges.length ? 'discard' : undefined),
        },
      ),
    ],
  })

  yield show('force', 'Tiap pipa punya aliran paling sedikit dan paling banyak. Kirim sebanyak mungkin dari s ke t tanpa melanggar keduanya.')
  edges.forEach(([, , lo], k) => !lo && forced.add(k))
  for (const [k, [a, b, lo]] of edges.entries()) {
    if (!lo) continue
    forced.add(k)
    extra.set(b, extra.get(b)! + lo)
    extra.set(a, extra.get(a)! - lo)
    yield show('force', `Pipa ${nodeName(a, n)} → ${nodeName(b, n)} wajib berisi ${lo}, jadi kirim dulu. ${nodeName(b, n)} kelebihan ${lo}, ${nodeName(a, n)} kekurangan ${lo}.`, [], [a, b])
  }

  const loopArc = net.to.length
  const total = edges.reduce((sum, e) => sum + e[3], 0)
  net.add(n, 1, total)
  loop = true
  const arcs = new Map<number, number>()
  for (const [v, x] of extra) {
    if (!x) continue
    arcs.set(v, net.to.length)
    if (x > 0) net.add(S, v, x)
    else net.add(v, T, -x)
  }
  const busiest = [...extra.keys()].reduce((best, v) => (touch(v) > touch(best) ? v : best), 1)
  /** Total forced flow at a node, in and out. */
  function touch(v: number) {
    return edges.reduce((sum, [a, b, lo]) => sum + (a === v || b === v ? lo : 0), 0)
  }
  const into = edges.reduce((sum, [, b, lo]) => sum + (b === busiest ? lo : 0), 0)
  const out = touch(busiest) - into
  yield {
    ...show('loop', 'Yang sampai di t boleh kembali ke s, jadi pasang sisi bantu dari t ke s (garis putus). Dengan begitu saldo semua simpul harus 0.'),
    ask: ask(
      `Aliran wajib yang masuk ke ${nodeName(busiest, n)} ada ${into}, yang keluar ${out}. Berapa saldonya?`,
      signed(into - out),
      [signed(into + out), signed(out - into), signed(into)],
      `Masuk − keluar = ${into} − ${out} = ${signed(into - out)}. ${into > out ? 'Kelebihan itu harus dialirkan ke tempat lain.' : into < out ? 'Kekurangan itu harus diisi dari tempat lain.' : 'Simpul ini sudah seimbang.'}`,
    ),
  }
  for (let path = net.path(net.reach(S), T); path; path = net.path(net.reach(S), T)) {
    const got = net.push(path)
    const inner = path.slice(1, -1)
    const [from, to] = [net.to[path[0]], net.to[path[path.length - 1] ^ 1]]
    extra.set(from, extra.get(from)! - got)
    extra.set(to, extra.get(to)! + got)
    yield show('balance', `${nodeName(from, n)} kelebihan dan ${nodeName(to, n)} kekurangan. Alirkan ${got} lewat ${route(net, inner, n)}.`, inner)
  }
  const stuck = [...extra].filter(([, x]) => x > 0).map(([v]) => nodeName(v, n))
  if (stuck.length) {
    yield show('fix', `${stuck.join(' dan ')} masih kelebihan, tetapi tidak ada sisa ruang ke simpul yang kekurangan. Batas-batas ini mustahil dipenuhi bersama.`)
    return -1
  }
  flow = net.cap[loopArc + 1]
  yield show('valid', `Semua saldo 0, jadi alirannya sah. Lewat sisi bantu kembali ${flow}, artinya aliran dari s ke t sekarang ${flow}.`)
  net.cap[loopArc] = net.cap[loopArc + 1] = 0
  loop = false
  for (let path = net.path(net.reach(1), n); path; path = net.path(net.reach(1), n)) {
    const got = net.push(path)
    flow += got
    yield show('more', `Sisi bantu dilepas. Masih ada ruang di ${route(net, path, n)}: tambah ${got}. Aliran menjadi ${flow}.`, path)
  }
  yield show('end', `Tidak ada jalur lagi dari s ke t. Aliran terbesar yang memenuhi semua batas: ${flow}.`)
  return flow
}
