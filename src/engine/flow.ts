/** Residual network and its drawing, shared by the flow topics. */
import { network } from './layout.ts'
import type { GraphPanel, Tone } from './types.ts'

/** Arc i and arc i ^ 1 are each other's reverse, so the k-th edge added is arc 2k. */
export class Net {
  to: number[] = []
  cap: number[] = []
  cost: number[] = []
  /** Arcs that leave each node. Nodes are 1..n. */
  g: number[][]

  constructor(n: number) {
    this.g = Array.from({ length: n + 1 }, () => [])
  }

  add(u: number, v: number, cap: number, cost = 0) {
    this.g[u].push(this.to.length)
    this.g[v].push(this.to.length + 1)
    this.to.push(v, u)
    this.cap.push(cap, 0)
    this.cost.push(cost, -cost)
  }

  /** Breadth first search over arcs with room left: node to the arc that reached it. */
  reach(s: number): Map<number, number> {
    const via = new Map([[s, -1]])
    for (const u of via.keys())
      for (const i of this.g[u])
        if (this.cap[i] > 0 && !via.has(this.to[i])) via.set(this.to[i], i)
    return via
  }

  /** Bellman-Ford over arcs with room left: node to the last arc of its cheapest path, and the prices. */
  cheapest(s: number): { via: Map<number, number>; price: Map<number, number> } {
    const via = new Map([[s, -1]])
    const price = new Map([[s, 0]])
    for (let changed = true; changed; ) {
      changed = false
      this.to.forEach((v, i) => {
        const from = price.get(this.to[i ^ 1])
        if (this.cap[i] <= 0 || from === undefined || from + this.cost[i] >= (price.get(v) ?? Infinity)) return
        price.set(v, from + this.cost[i])
        via.set(v, i)
        changed = true
      })
    }
    return { via, price }
  }

  /** Arcs from the start of a search to t, or null when t was not reached. */
  path(via: Map<number, number>, t: number): number[] | null {
    if (!via.has(t)) return null
    const arcs: number[] = []
    for (let i = via.get(t)!; i >= 0; i = via.get(this.to[i ^ 1])!) arcs.unshift(i)
    return arcs
  }

  /** Sends as much as fits through the path and returns that amount. */
  push(path: number[]): number {
    const got = Math.min(...path.map((i) => this.cap[i]))
    for (const i of path) {
      this.cap[i] -= got
      this.cap[i ^ 1] += got
    }
    return got
  }
}

interface View {
  /** Arcs drawn in the active colour. */
  path?: number[]
  sub?: (v: number) => string | undefined
  nodeTone?: (v: number) => Tone | undefined
  edgeTone?: (k: number) => Tone | undefined
}

/** Name of a node: s and t at the ends, a number in between. */
export const nodeName = (v: number, n: number) => (v === 1 ? 's' : v === n ? 't' : String(v))
/** The nodes along a path of arcs. */
export const route = (net: Net, path: number[], n: number) => [net.to[path[0] ^ 1], ...path.map((i) => net.to[i])].map((v) => nodeName(v, n)).join(' → ')

/** Draws nodes 1..n and the first edges of the network. `text` gets the edge number and its flow. */
export function drawFlow(label: string, n: number, edges: number[][], net: Net, text: (k: number, used: number) => string, view: View = {}): GraphPanel {
  const { path = [], sub, nodeTone, edgeTone } = view
  const onPath = new Set(path.flatMap((i) => [net.to[i], net.to[i ^ 1]]))
  return {
    kind: 'graph',
    directed: true,
    label,
    nodes: [...network(n)].map(([v, at]) => ({ id: v, ...at, text: nodeName(v, n), sub: sub?.(v), tone: nodeTone ? nodeTone(v) : onPath.has(v) ? 'active' : undefined })),
    edges: edges.map(([a, b], k) => {
      const back = path.includes(2 * k + 1)
      // An edge used backwards is drawn backwards, unless the opposite edge already takes that place.
      const flip = back && !edges.some(([x, y]) => x === b && y === a)
      return {
        from: flip ? b : a,
        to: flip ? a : b,
        text: text(k, net.cap[2 * k + 1]),
        tone: edgeTone ? edgeTone(k) : back || path.includes(2 * k) ? 'active' : net.cap[2 * k] === 0 ? 'discard' : undefined,
      }
    }),
  }
}
