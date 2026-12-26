/** Builds prefix sums, then answers one range with a single subtraction. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Range [l, r], both ends included. */
export function* prefixSum(a: number[], l: number, r: number): Generator<Step, number> {
  const p = [0]

  /** `now` is the new entry of p. In the last steps the range and the two used entries are painted instead. */
  const show = (line: string, note: string, now = -1, answer = false): Step => {
    const inA = (i: number): Tone | undefined => (answer ? (i >= l && i <= r ? 'done' : undefined) : i === now - 1 ? 'active' : undefined)
    const inP = (i: number): Tone | undefined => (answer ? (i === l || i === r + 1 ? 'candidate' : undefined) : i === now ? 'active' : i === now - 1 ? 'candidate' : undefined)
    return {
      line,
      note,
      panels: [
        { kind: 'array', label: 'Array a', slots: a.length + 1, cells: a.map((v, i) => ({ id: i, text: v, sub: i, tone: inA(i) })) },
        { kind: 'array', label: 'p[i] = jumlah i elemen pertama', slots: a.length + 1, cells: p.map((v, i) => ({ id: i, text: v, sub: i, tone: inP(i) })) },
      ],
    }
  }

  yield show('zero', 'p[0] = 0: jumlah nol elemen. Entri ini membuat rumusnya berlaku juga untuk rentang yang mulai dari awal.')
  for (let i = 0; i < a.length; i++) {
    p.push(p[i] + a[i])
    const next = a[i + 1]
    yield {
      ...show('build', `p[${i + 1}] = p[${i}] + a[${i}] = ${p[i]} + ${a[i]} = ${p[i + 1]}.`, i + 1),
      ask:
        i === 1 && next !== undefined
          ? ask(`Berapa p[${i + 2}]?`, p[i + 1] + next, [next, p[i] + next, p[i + 1] + a[i]], `p[${i + 2}] = p[${i + 1}] + a[${i + 1}] = ${p[i + 1]} + ${next}. Tidak perlu menjumlah dari awal.`)
          : undefined,
    }
  }
  const f = (x: number, y: number) => `p[${x}] − p[${y}]`
  yield {
    ...show('build', `Persiapan selesai. Sekarang: berapa jumlah a[${l}] sampai a[${r}]?`),
    ask: ask('Rumus mana yang benar?', f(r + 1, l), [f(r, l), ...(l < r ? [f(r + 1, l + 1)] : []), f(r, Math.max(0, l - 1))], `p[${r + 1}] memuat semua elemen sampai indeks ${r}. Kurangi elemen sebelum indeks ${l}, yaitu p[${l}].`),
  }
  const answer = p[r + 1] - p[l]
  yield show('query', `p[${r + 1}] − p[${l}] = ${p[r + 1]} − ${p[l]} = ${answer}. Satu pengurangan, berapa pun panjang rentangnya.`, -1, true)
  return answer
}
