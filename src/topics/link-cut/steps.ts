/** Link-cut tree seen from above: which edges are preferred, and how `access` rewires them. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

export type Op = { kind: 'jumlah' | 'potong'; v: number } | { kind: 'pasang'; v: number; p: number }

/** Why an operation is impossible right now, or null. parent[v] is 0 for a root. */
export function problem(parent: number[], op: Op): string | null {
  if (op.kind !== 'pasang') return op.kind === 'jumlah' || parent[op.v] ? null : `simpul ${op.v} sudah menjadi akar, tidak ada yang dipotong`
  if (parent[op.v]) return `simpul ${op.v} masih punya induk, potong dulu`
  for (let u = op.p; u; u = parent[u]) if (u === op.v) return `${op.p} ada di bawah ${op.v}, jadi akan terbentuk putaran`
  return null
}

/** parent[1..n] with 0 for roots, value[1..n]. Returns the answer of every "jumlah": the sum from the root to v. */
export function* linkCut(parent0: number[], value: number[], ops: Op[]): Generator<Step, number[]> {
  const n = parent0.length - 1
  const parent = [...parent0]
  const nodes = Array.from({ length: n }, (_, i) => i + 1)
  /** Preferred child of each node, 0 for none. */
  const pref: number[] = Array(n + 1).fill(0)
  const answers: number[] = []

  // The drawing must stay equally wide, so the largest number of leaves is found first.
  const leaves = (p: number[]) => nodes.filter((v) => !p.includes(v)).length
  const shadow = [...parent]
  let slots = leaves(shadow)
  for (const op of ops) {
    if (op.kind === 'potong') shadow[op.v] = 0
    if (op.kind === 'pasang') shadow[op.v] = op.p
    slots = Math.max(slots, leaves(shadow))
  }

  const topOf = (v: number): number => (parent[v] && pref[parent[v]] === v ? topOf(parent[v]) : v)
  const chain = (v: number) => {
    const out = [topOf(v)]
    while (pref[out[out.length - 1]]) out.push(pref[out[out.length - 1]])
    return out
  }
  const show = (line: string, note: string, tone: (v: number) => Tone | undefined = () => undefined, read: number[] = []): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'tree',
        label: 'Garis tebal biru: sisi pilihan. Di bawah simpul: nilainya',
        slots,
        nodes: nodes.map((v) => ({ id: v, parent: parent[v] || null, text: v, sub: String(value[v]), tone: tone(v), edge: parent[v] && pref[parent[v]] === v ? ('done' as const) : undefined })),
      },
      { kind: 'array', label: 'Isi satu rantai, dari atas ke bawah', slots: n, cells: read.map((v) => ({ id: v, text: value[v], sub: v, tone: tone(v) })) },
      { kind: 'array', label: 'Jawaban sejauh ini', slots: ops.filter((o) => o.kind === 'jumlah').length, cells: answers.map((x, i) => ({ id: i, text: x, tone: 'done' as const })) },
    ],
  })

  /** Makes root..v one chain. */
  function* access(v: number, goal: string): Generator<Step> {
    let jumps = 0
    for (let u = topOf(v); parent[u]; u = topOf(parent[u])) jumps++
    const mine = chain(v)
    yield {
      ...show('jump', `${goal} Mulai dari ${v}: ${pref[v] ? `lepaskan ${pref[v]}, karena ada di bawah tujuan` : `di bawahnya tidak ada sisi pilihan`}.`, (u) => (u === v ? 'active' : mine.includes(u) ? 'candidate' : undefined), mine),
      ask: ask(
        `Dari ${v} sampai ke akar, berapa kali harus pindah rantai?`,
        jumps,
        [jumps + 1, jumps - 1 >= 0 ? jumps - 1 : 2, 0, chain(v).length],
        `Tiap sisi tipis di jalan ke akar berarti satu kali pindah. Sisi tebal dilewati dalam satu rantai.`,
      ),
    }
    pref[v] = 0
    for (let top = topOf(v); parent[top]; top = topOf(top)) {
      const p = parent[top]
      const dropped = pref[p]
      pref[p] = top
      const now = chain(v)
      yield show('jump', `Puncak rantai ini ${top}, induknya ${p}. Sekarang ${p} memilih ${top}${dropped ? ` dan melepas ${dropped}` : ''}. Rantainya memanjang ke atas.`, (u) => (u === p ? 'active' : now.includes(u) ? 'candidate' : undefined), now)
    }
  }

  yield show('start', 'Tiap simpul boleh memilih satu anak. Sisi pilihan menyambung simpul menjadi rantai. Awalnya belum ada yang dipilih, jadi tiap simpul rantai sendiri.')
  for (const op of ops) {
    const { v } = op
    if (op.kind === 'pasang') {
      parent[v] = op.p
      yield show('link', `Pasang ${v} di bawah ${op.p}. Cukup catat induknya, dan sisi baru ini belum menjadi pilihan.`, (u) => (u === v ? 'active' : u === op.p ? 'candidate' : undefined))
      continue
    }
    yield* access(v, op.kind === 'jumlah' ? `Jumlah dari akar ke ${v}.` : `Potong ${v} dari induknya.`)
    const path = chain(v)
    if (op.kind === 'jumlah') {
      answers.push(path.reduce((sum, u) => sum + value[u], 0))
      yield show('sum', `Jalur akar ke ${v} sekarang satu rantai. Jumlahnya sudah tersimpan di puncak splay: ${answers[answers.length - 1]}.`, (u) => (path.includes(u) ? 'done' : undefined), path)
    } else {
      const p = parent[v]
      pref[p] = 0
      parent[v] = 0
      yield show('cut', `${v} ada di ujung bawah rantai, jadi memotongnya hanya melepas satu hubungan ke ${p}. Sekarang ${v} menjadi akar.`, (u) => (u === v ? 'active' : u === p ? 'candidate' : undefined), chain(v))
    }
  }
  yield show('whole', `Selesai. Jawaban: ${answers.join(', ')}.`)
  return answers
}
