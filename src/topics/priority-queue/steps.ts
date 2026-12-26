/** Binary max-heap: push every number, then pop the largest one. */
import { ask } from '../../engine/run.ts'
import type { Step } from '../../engine/types.ts'

/** Returns the heap array after all pushes, before the pop. */
export function* heap(input: number[]): Generator<Step, number[]> {
  let h: { id: number; v: number }[] = []
  const up = (i: number) => Math.floor((i - 1) / 2)

  /** `now` is the index that moves, `other` the one it is compared with. */
  const show = (line: string, note: string, now = -1, other = -1): Step => {
    const tone = (i: number) => (i === now ? ('active' as const) : i === other ? ('candidate' as const) : undefined)
    return {
      line,
      note,
      panels: [
        { kind: 'tree', label: 'Heap: tiap induk ≥ anaknya', slots: Math.max(4, Math.ceil(input.length / 2)), nodes: h.map((x, i) => ({ id: x.id, parent: i ? h[up(i)].id : null, text: x.v, tone: tone(i) })) },
        { kind: 'array', label: 'Disimpan sebagai array: induk dari i ada di (i − 1) / 2', slots: input.length, cells: h.map((x, i) => ({ id: x.id, text: x.v, sub: i, tone: tone(i) })) },
      ],
    }
  }
  const swap = (i: number, j: number) => ([h[i], h[j]] = [h[j], h[i]])

  for (const [id, v] of input.entries()) {
    h.push({ id, v })
    let i = h.length - 1
    let climbs = 0
    for (let k = i; k > 0 && h[up(k)].v < v; k = up(k)) climbs++
    yield {
      ...show('add', id ? `${v} masuk di tempat kosong pertama, indeks ${i}. Aturannya mungkin rusak di jalur ke atas.` : `${v} masuk ke heap yang kosong dan menjadi akar.`, i),
      ask: id ? ask(`Berapa kali ${v} akan naik?`, climbs, [climbs + 1, climbs ? climbs - 1 : 2, climbs + 2], climbs ? `Ia naik selama induknya lebih kecil, yaitu ${climbs} kali.` : `Induknya, ${h[up(i)].v}, tidak lebih kecil. Aturannya sudah terpenuhi.`) : undefined,
    }
    while (i > 0 && h[up(i)].v < h[i].v) {
      const p = up(i)
      swap(i, p)
      yield show('up', `Induknya (${h[i].v}) lebih kecil dari ${v}: tukar. ${v} naik ke indeks ${p}.`, p, i)
      i = p
    }
  }
  const filled = h.map((x) => x.v)

  const top = h[0].v
  h = [h[h.length - 1], ...h.slice(1, -1)]
  yield show('pop', `Sekarang ambil yang terbesar, ${top}. Tempatnya diisi elemen terakhir, ${h[0].v}.`, 0)
  for (let i = 0; ; ) {
    const kids = [2 * i + 1, 2 * i + 2].filter((c) => c < h.length)
    const big = kids.reduce((b, c) => (h[c].v > h[b].v ? c : b), i)
    if (big === i) break
    swap(i, big)
    yield show('down', `Anak terbesarnya, ${h[i].v}, lebih besar dari ${h[big].v}: tukar. ${h[big].v} turun.`, big, i)
    i = big
  }
  yield show('end', `Aturannya pulih, dan yang terbesar berikutnya, ${h[0].v}, sudah menunggu di akar.`)
  return filled
}
