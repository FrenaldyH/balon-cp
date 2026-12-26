/** Kuhn's algorithm: everybody already placed may be asked to move. */
import type { Edge } from '../../engine/graph.ts'
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** People 1..left, jobs 1..right. Returns the largest number of pairs. */
export function* matching(left: number, right: number, pairs: Edge[]): Generator<Step, number> {
  const jobs = (u: number) => pairs.filter(([a]) => a === u).map(([, b]) => b).sort((a, b) => a - b)
  const owner = new Map<number, number>()
  let asked = new Set<number>()
  /** Pairs on the path that is being explored: who wants what. */
  let wish: Edge[] = []

  /** Both rows are centred, so the drawing is as wide as the longer one. */
  const wide = Math.max(left, right)
  const x = (i: number, count: number) => 50 + (i - 1 + (wide - count) / 2) * 105
  const show = (line: string, note: string, hot: Edge[] = wish): Step => {
    const people = (u: number): Tone | undefined => (hot.some(([a]) => a === u) ? 'active' : [...owner.values()].includes(u) ? 'done' : undefined)
    const job = (v: number): Tone | undefined => (hot.some(([, b]) => b === v) ? 'active' : asked.has(v) && line !== 'end' ? 'discard' : owner.has(v) ? 'done' : undefined)
    return {
      line,
      note,
      panels: [
        {
          kind: 'graph',
          label: `Atas = orang, bawah = tugas. Pasangan: ${owner.size}`,
          nodes: [
            ...Array.from({ length: left }, (_, i) => ({ id: i + 1, x: x(i + 1, left), y: 42, text: String(i + 1), tone: people(i + 1) })),
            ...Array.from({ length: right }, (_, i) => ({ id: 10 + i + 1, x: x(i + 1, right), y: 232, text: String(i + 1), tone: job(i + 1) })),
          ],
          edges: pairs.map(([u, v]) => ({ from: u, to: 10 + v, tone: hot.some(([a, b]) => a === u && b === v) ? 'active' : owner.get(v) === u ? 'done' : undefined })),
        },
      ],
    }
  }

  /** Whether u can get a job, without changing anything. Used to know the answer of a question. */
  const possible = (u: number, seen: Set<number>): boolean =>
    jobs(u).some((v) => {
      if (seen.has(v)) return false
      seen.add(v)
      return !owner.has(v) || possible(owner.get(v)!, seen)
    })

  /** Finds a job for u. Pairs only change on the way back, when a free job has been found. */
  function* place(u: number): Generator<Step, boolean> {
    for (const v of jobs(u)) {
      if (asked.has(v)) continue
      asked.add(v)
      const holder = owner.get(v)
      wish = [...wish, [u, v]]
      if (holder === undefined) {
        yield show('move', wish.length > 1 ? `Orang ${u} pindah ke tugas ${v} yang masih kosong. Semua yang diminta pindah bisa bergeser.` : `Tugas ${v} masih kosong. Berikan ke orang ${u}.`)
      } else {
        yield show('try', `Orang ${u} mau tugas ${v}, tetapi sudah dipegang orang ${holder}. Bisakah orang ${holder} pindah?`)
        if (!(yield* place(holder))) {
          wish = wish.slice(0, -1)
          continue
        }
      }
      owner.set(v, u)
      return true
    }
    yield show('fail', `Orang ${u} tidak punya pilihan lain yang belum dicoba.`, [...wish, [u, 0]])
    return false
  }

  yield show('try', 'Pasangkan orang dengan tugas yang bisa ia kerjakan. Tiap orang dan tiap tugas paling banyak sekali. Berapa pasangan terbanyak?')
  for (let u = 1; u <= left; u++) {
    asked = new Set()
    wish = []
    const list = jobs(u)
    const taken = list.length > 0 && list.every((v) => owner.has(v))
    const wins = possible(u, new Set())
    yield {
      ...show('try', list.length ? `Giliran orang ${u}. Ia bisa mengerjakan tugas ${list.join(', ')}.` : `Orang ${u} tidak bisa mengerjakan tugas apa pun.`, [[u, 0]]),
      ask: taken
        ? ask(
            `Semua tugas untuk orang ${u} sudah dipegang orang lain. Apakah banyaknya pasangan masih bisa bertambah?`,
            wins ? 'Bisa, dengan bergeser' : 'Tidak bisa',
            ['Bisa, dengan bergeser', 'Tidak bisa'],
            wins ? 'Pemegangnya pindah ke tugas lain, dan rantainya berakhir di tugas yang masih kosong.' : 'Semua rantai perpindahan berakhir di tugas yang juga sudah dipegang.',
          )
        : undefined,
    }
    if (!list.length) continue
    const before = owner.size
    yield* place(u)
    const moved = wish
    asked = new Set()
    wish = []
    yield show('gain', owner.size > before ? `Sekarang ada ${owner.size} pasangan${moved.length > 1 ? `, setelah ${moved.length - 1} orang bergeser` : ''}.` : `Orang ${u} tidak kebagian. Tetap ${owner.size} pasangan.`)
  }
  yield show('end', `Paling banyak ${owner.size} pasangan. Tidak ada lagi rantai perpindahan yang berakhir di tugas kosong.`)
  return owner.size
}
