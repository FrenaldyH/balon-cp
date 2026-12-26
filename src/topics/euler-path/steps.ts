/** Hierholzer: walk until stuck, then write the route down while stepping back. */
import { neighbours, type Edge } from '../../engine/graph.ts'
import { ellipse } from '../../engine/layout.ts'
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Undirected graph with nodes 1..n. Returns the route, or an empty list when there is none. */
export function* eulerPath(n: number, edges: Edge[]): Generator<Step, number[]> {
  const ids = Array.from({ length: n }, (_, i) => i + 1)
  const pos = ellipse(ids)
  const adj = neighbours(n, edges)
  const key = (a: number, b: number) => `${Math.min(a, b)}-${Math.max(a, b)}`
  const used = new Set<string>()
  const written = new Set<string>()
  const stack: number[] = []
  const path: number[] = []

  const show = (line: string, note: string, at = 0, hot = '', odd: number[] = []): Step => {
    const tone = (v: number): Tone | undefined => (v === at ? 'active' : odd.includes(v) ? 'candidate' : undefined)
    return {
      line,
      note,
      panels: [
        {
          kind: 'graph',
          label: 'Tebal = sudah dilewati, biru = ditulis',
          nodes: ids.map((v) => ({ id: v, ...pos.get(v)!, text: String(v), tone: tone(v), sub: line === 'degree' ? String(adj[v].length) : undefined })),
          edges: edges.map(([from, to]) => {
            const k = key(from, to)
            return { from, to, tone: k === hot ? 'active' : written.has(k) ? 'done' : used.has(k) ? 'candidate' : undefined }
          }),
        },
        { kind: 'array', label: 'Tumpukan (kanan = posisi sekarang)', slots: edges.length + 1, cells: stack.map((v, i) => ({ id: i, text: v, tone: i === stack.length - 1 ? 'active' : 'candidate' })) },
        { kind: 'array', label: 'Ditulis dari belakang', slots: edges.length + 1, cells: path.map((v, i) => ({ id: i, text: v, tone: 'done' })) },
      ],
    }
  }

  const odd = ids.filter((v) => adj[v].length % 2)
  const start = odd[0] ?? ids.find((v) => adj[v].length)!
  yield {
    ...show('degree', 'Bisakah semua sisi dilewati tepat sekali? Hitung dulu sisi di tiap simpul. Kuning = banyaknya ganjil.', 0, '', odd),
    ask: ask(
      `Ada ${odd.length} simpul dengan sisi berjumlah ganjil. Apa artinya?`,
      odd.length > 2 ? 'Rutenya tidak ada' : odd.length ? 'Mulai dan selesai di dua simpul itu' : 'Rutenya kembali ke titik awal',
      ['Rutenya tidak ada', 'Mulai dan selesai di dua simpul itu', 'Rutenya kembali ke titik awal'],
      odd.length > 2 ? 'Simpul ganjil hanya boleh menjadi awal atau akhir rute, jadi paling banyak dua.' : 'Tiap kali lewat, satu sisi untuk masuk dan satu untuk keluar. Yang ganjil hanya mungkin awal dan akhir.',
    ),
  }
  if (odd.length > 2) {
    yield show('fail', `Ada ${odd.length} simpul ganjil, padahal paling banyak dua. Rutenya tidak ada.`, 0, '', odd)
    return []
  }
  stack.push(start)
  while (stack.length) {
    const u = stack[stack.length - 1]
    const free = adj[u].filter((v) => !used.has(key(u, v)))
    const left = edges.length - used.size
    if (free.length) {
      const v = free[0]
      used.add(key(u, v))
      stack.push(v)
      yield show('walk', `Dari ${u} lewat sisi yang belum dipakai ke ${v}. Sisa ${left - 1} sisi.`, v, key(u, v))
      continue
    }
    stack.pop()
    const before = stack[stack.length - 1]
    // Asked before the node is written, so it is attached to the step that shows the dead end.
    if (!path.length || adj[before]?.some((v) => !used.has(key(before, v)))) {
      stack.push(u)
      yield {
        ...show('write', left ? `Buntu di ${u}, padahal masih ada ${left} sisi yang belum dilewati.` : `Tidak ada sisi yang bebas lagi di ${u}.`, u),
        ask: ask(
          `Tidak ada sisi bebas di ${u}. Apa berikutnya?`,
          `Tulis ${u}, lalu mundur`,
          [`Ulang dari ${start}`, 'Hapus semua dan coba arah lain'],
          `Tidak ada yang bisa menyusul setelah ${u}, jadi ia bagian paling belakang dari rute yang tersisa. Jalan memutar yang terlewat akan diselipkan saat mundur.`,
        ),
      }
      stack.pop()
    }
    path.push(u)
    if (before) written.add(key(before, u))
    yield show('write', before === undefined ? `Tulis ${u}. Tumpukan kosong.` : `Tulis ${u} dan mundur ke ${before}.`, before)
  }
  const missed = edges.length - used.size
  if (missed) {
    yield show('end', `${missed} sisi tidak pernah terjangkau karena berada di bagian lain dari graf. Rutenya tidak ada.`)
    return []
  }
  const route = path.toReversed()
  yield show('end', `Baca dari belakang: ${route.join(' → ')}. Semua ${edges.length} sisi dilewati tepat sekali.`)
  return route
}
