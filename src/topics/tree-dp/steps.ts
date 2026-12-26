/** Chooses nodes of a tree without choosing two neighbours. Every node reports two numbers to its parent. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** `parents[i]` is the parent of node i + 2, `w[i]` the value of node i + 1. Returns the best total. */
export function* bestParty(parents: number[], w: number[]): Generator<Step, number> {
  const ids = w.map((_, i) => i + 1)
  const up = (v: number) => (v === 1 ? null : parents[v - 2])
  const kids = (u: number) => ids.filter((v) => up(v) === u)
  /** Finished nodes: best total with the node, and without it. */
  const take = new Map<number, number>()
  const skip = new Map<number, number>()

  const show = (line: string, note: string, tone: (v: number) => Tone | undefined): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'tree',
        label: 'Di lingkaran: nilai simpul. Di bawahnya: terbaik jika diambil | jika dilewati',
        nodes: ids.map((v) => ({ id: v, parent: up(v), text: w[v - 1], sub: take.has(v) ? `${take.get(v)} | ${skip.get(v)}` : ' ', tone: tone(v) })),
      },
    ],
  })

  yield show('enter', 'Tiap simpul melaporkan dua angka ke induknya: terbaik jika ia diambil, dan jika dilewati. Mulai dari daun.', () => undefined)

  function* visit(u: number): Generator<Step> {
    const below = kids(u)
    for (const v of below) yield* visit(v)
    const tone = (v: number): Tone | undefined => (v === u ? 'active' : below.includes(v) ? 'candidate' : undefined)
    const withU = w[u - 1] + below.reduce((s, v) => s + skip.get(v)!, 0)
    const withoutU = below.reduce((s, v) => s + Math.max(take.get(v)!, skip.get(v)!), 0)
    if (!below.length) {
      take.set(u, withU)
      skip.set(u, 0)
      yield show('leave', `Daun: diambil memberi ${withU}, dilewati memberi 0.`, tone)
      return
    }
    yield {
      ...show('take', `Kalau ${w[u - 1]} diambil, semua anaknya harus dilewati: jumlahkan angka kanan mereka.`, tone),
      ask: ask(
        `Simpul bernilai ${w[u - 1]} diambil. Berapa total terbaik di subtree-nya?`,
        withU,
        [w[u - 1] + withoutU, w[u - 1] + below.reduce((s, v) => s + take.get(v)!, 0), w[u - 1]],
        `Anak dari simpul yang diambil tidak boleh diambil: ${w[u - 1]} + ${below.map((v) => skip.get(v)).join(' + ')} = ${withU}.`,
      ),
    }
    take.set(u, withU)
    skip.set(u, withoutU)
    yield show('skip', `Diambil ${withU}. Dilewati ${withoutU}, karena tiap anak bebas memilih angkanya yang lebih besar.`, tone)
  }
  yield* visit(1)

  const best = Math.max(take.get(1)!, skip.get(1)!)
  /** Repeats the choices from the root to find which nodes were taken. */
  const chosen: number[] = []
  const pick = (u: number, free: boolean) => {
    const yes = free && take.get(u)! > skip.get(u)!
    if (yes) chosen.push(u)
    for (const v of kids(u)) pick(v, !yes)
  }
  pick(1, true)
  yield show('end', `Di akar, yang lebih besar dari ${take.get(1)} dan ${skip.get(1)} adalah ${best}. Simpul biru yang terpilih.`, (v) => (chosen.includes(v) ? 'done' : undefined))
  return best
}
