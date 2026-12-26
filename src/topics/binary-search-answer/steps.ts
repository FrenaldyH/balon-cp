/** Binary search over the answer: guess a limit, count the parts, halve the range. */
import { ask } from '../../engine/run.ts'
import type { Cell, Step } from '../../engine/types.ts'

/** Part number of each element when parts are filled greedily up to `limit`. */
export function split(a: number[], limit: number): number[] {
  let [part, sum] = [1, 0]
  return a.map((x) => {
    if (sum + x > limit) [part, sum] = [part + 1, 0]
    sum += x
    return part
  })
}

export function* smallestLimit(a: number[], k: number): Generator<Step, number> {
  let lo = Math.max(...a)
  let hi = a.reduce((s, x) => s + x, 0)
  const tried = new Map<number, boolean>()
  // Each guess halves the range, so this many cells are always enough.
  const slots = Math.ceil(Math.log2(hi - lo + 1)) + 1

  /** `limit` cuts the array; `now` is a guess that has no verdict yet. */
  const show = (line: string, note: string, limit?: number, now?: number): Step => {
    const parts = limit === undefined ? undefined : split(a, limit)
    const guesses = [...new Set([...tried.keys(), ...(now === undefined ? [] : [now])])].sort((x, y) => x - y)
    return {
      line,
      note,
      panels: [
        {
          kind: 'array',
          label: parts ? `Batas ${limit}: ${parts[parts.length - 1]} bagian (nomornya di bawah)` : 'Array a',
          cells: a.map((x, i): Cell => ({ id: i, text: x, sub: parts ? parts[i] : '', tone: line === 'end' ? 'done' : parts && parts[i] % 2 ? 'candidate' : undefined })),
        },
        {
          kind: 'array',
          label: `Cukup ${k} bagian? Jawaban di antara ${lo} dan ${hi}`,
          slots,
          cells: guesses.map((g): Cell => {
            const verdict = tried.get(g)
            return { id: g, text: g, sub: verdict === undefined ? '?' : verdict ? 'ya' : 'tidak', tone: verdict === undefined ? 'active' : verdict ? 'done' : 'discard' }
          }),
        },
      ],
    }
  }

  yield show('bounds', `Potong array menjadi paling banyak ${k} bagian. Batas terkecil yang masuk akal ${lo}, elemen terbesar; batas ${hi} pasti cukup, satu bagian saja.`)
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2)
    const need = split(a, mid)[a.length - 1]
    const enough = need <= k
    const [down, up] = [`Cari di ${lo} sampai ${mid}`, `Cari di ${mid + 1} sampai ${hi}`]
    yield {
      ...show('check', `Tebak ${mid}. Isi tiap bagian sepenuh mungkin tanpa melewati ${mid}: butuh ${need} bagian.`, mid, mid),
      ask: ask(
        `Butuh ${need} bagian, yang boleh ${k}. Lanjut ke mana?`,
        enough ? down : up,
        [down, up, ...(enough ? [`Selesai, jawabannya ${mid}`] : [])],
        enough ? `Batas ${mid} cukup, jadi semua batas yang lebih besar juga cukup. Mungkin ada yang lebih kecil lagi.` : `Batas ${mid} terlalu ketat. Semua yang lebih kecil juga gagal, jadi buang sekaligus.`,
      ),
    }
    tried.set(mid, enough)
    if (enough) hi = mid
    else lo = mid + 1
    yield show(enough ? 'enough' : 'short', enough ? `${need} ≤ ${k}: cukup. Buang semua yang di atas ${mid}.` : `${need} > ${k}: tidak cukup. Buang ${mid} dan semua yang di bawahnya.`, mid)
  }
  yield show('end', `Tinggal satu kemungkinan: ${lo}. Semua yang dicoba di bawahnya gagal, semua yang di atasnya cukup.`, lo)
  return lo
}
