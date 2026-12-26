/** Small-to-large merging: the smaller set is poured into the larger one, never the other way. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** `parents[i]` is the parent of node i + 2. Returns the answer of every node, and how many elements were poured. */
export function* coloursBelow(parents: number[], colour: number[]): Generator<Step, { answers: number[]; moves: number }> {
  const n = colour.length
  const ids = colour.map((_, i) => i + 1)
  const up = (v: number) => (v === 1 ? null : parents[v - 2])
  const bag = new Map(ids.map((v) => [v, new Set([colour[v - 1]])]))
  const answers = new Map<number, number>()
  const slots = new Set(colour).size
  const list = (s: Set<number>) => [...s].sort((a, b) => a - b)
  let moves = 0

  interface View {
    now?: number[]
    big?: Set<number>
    small?: Set<number>
    fresh?: number[]
  }
  const show = (line: string, note: string, { now = [], big, small, fresh = [] }: View = {}): Step => {
    const cells = (s: Set<number> | undefined, tone: Tone) => (s ? list(s).map((c) => ({ id: c, text: c, tone: fresh.includes(c) ? ('active' as Tone) : tone })) : [])
    return {
      line,
      note,
      panels: [
        {
          kind: 'tree',
          label: 'Di bawah simpul: warnanya (w), lalu banyak warna di subtree-nya',
          nodes: ids.map((v) => ({ id: v, parent: up(v), text: v, sub: `w${colour[v - 1]}` + (answers.has(v) ? `: ${answers.get(v)}` : ''), tone: now.includes(v) ? 'active' : answers.has(v) ? 'done' : undefined })),
        },
        { kind: 'array', label: 'Kumpulan besar, tetap di tempatnya', slots, cells: cells(big, 'done') },
        { kind: 'array', label: `Kumpulan kecil, dituang. Sejauh ini ${moves} warna dituang`, slots, cells: cells(small, 'candidate') },
      ],
    }
  }

  yield show('start', 'Tiap simpul mulai dengan kumpulan berisi warnanya sendiri. Kumpulan anak digabung ke induknya, dari bawah ke atas.')
  for (let v = n; v > 1; v--) {
    const p = up(v)!
    answers.set(v, bag.get(v)!.size)
    const swapped = bag.get(p)!.size < bag.get(v)!.size
    const [big, small] = swapped ? [bag.get(v)!, bag.get(p)!] : [bag.get(p)!, bag.get(v)!]
    const union = new Set([...big, ...small])
    const fresh = list(small).filter((c) => !big.has(c))
    yield {
      ...show('swap', `Simpul ${v} selesai: ${answers.get(v)} warna. Gabungkan dengan induknya, ${p}. ${swapped ? `Kumpulan milik ${v} lebih besar, jadi milik ${p} yang dituang.` : `Kumpulan milik ${v} yang dituang.`}`, { now: [v, p], big, small }),
      ask: ask(
        `Kumpulan besar berisi ${list(big).join(', ')}. Kumpulan kecil berisi ${list(small).join(', ')}. Berapa warna setelah digabung?`,
        union.size,
        [big.size + small.size, big.size, union.size + 1, small.size],
        big.size + small.size > union.size ? 'Warna yang ada di kedua kumpulan hanya dihitung sekali.' : `Tidak ada warna yang sama: ${big.size} + ${small.size} = ${union.size}.`,
      ),
    }
    moves += small.size
    bag.set(p, union)
    bag.set(v, new Set())
    yield show('pour', `${small.size} warna dituang${fresh.length < small.size ? `, ${small.size - fresh.length} di antaranya sudah ada` : ''}. Simpul ${p} sekarang memegang ${union.size} warna.`, { now: [p], big: union, fresh })
  }
  answers.set(1, bag.get(1)!.size)
  yield show('answer', `Akar selesai: ${answers.get(1)} warna di seluruh tree.`, { now: [1], big: bag.get(1)! })
  yield show('end', `Selesai. Seluruhnya hanya ${moves} warna yang dituang.`)
  return { answers: ids.map((v) => answers.get(v)!), moves }
}
