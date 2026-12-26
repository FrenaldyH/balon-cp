/** Fast power: walk over the bits of the exponent, from the lowest. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Returns a^b mod m. */
export function* fastPower(a: number, b: number, m: number): Generator<Step, number> {
  const bits = [...b.toString(2)].reverse().map(Number)
  const squares = [a % m]
  let r = 1 % m
  const used: number[] = []

  /** `now` is the bit being read. Rows are drawn from the highest bit, as numbers are written. */
  const show = (line: string, note: string, now: number, fresh = false): Step => {
    const order = bits.map((_, i) => bits.length - 1 - i)
    const tone = (i: number): Tone | undefined => (i === now ? 'active' : used.includes(i) ? 'done' : i < now ? 'discard' : undefined)
    return {
      line,
      note,
      panels: [
        { kind: 'array', label: `Pangkat ${b} dalam biner (di bawahnya: nilai tiap bit)`, cells: order.map((i) => ({ id: i, text: bits[i], sub: 2 ** i, tone: tone(i) })) },
        { kind: 'array', label: `${a} pangkat nilai bit itu, mod ${m}`, cells: order.map((i) => ({ id: i, text: squares[i] ?? '', tone: squares[i] === undefined ? undefined : tone(i) })) },
        { kind: 'array', label: 'Hasil sejauh ini', cells: [{ id: 'r', text: r, tone: fresh ? 'done' : undefined }] },
      ],
    }
  }

  yield show('init', `${b} = ${bits.flatMap((x, i) => (x ? [2 ** i] : [])).reverse().join(' + ')}. Cukup kalikan pangkat-pangkat itu.`, -1)
  for (const [i, bit] of bits.entries()) {
    const s = squares[i]
    const next = bit ? (r * s) % m : r
    yield {
      ...show('take', `Bit bernilai ${2 ** i}. Pangkatnya di kolom ini ${s}.`, i),
      ask: ask(`Hasil sejauh ini ${r}, dan bit ini ${bit}. Berapa hasilnya sekarang?`, next, [bit ? r : (r * s) % m, s, (r + s) % m, (s * s) % m], bit ? `Bitnya 1, jadi ikut dikalikan: ${r} × ${s} mod ${m} = ${next}.` : 'Bitnya 0, jadi pangkat ini dilewati.'),
    }
    if (bit) {
      const old = r
      r = next
      used.push(i)
      yield show('take', `Bitnya 1: ${old} × ${s} mod ${m} = ${r}.`, i, true)
    }
    if (i + 1 < bits.length) {
      squares.push((s * s) % m)
      yield show('square', `${bit ? '' : 'Bitnya 0, lewati. '}Kuadratkan untuk bit berikutnya: ${s} × ${s} mod ${m} = ${squares[i + 1]}.`, i)
    }
  }
  yield show('end', `${a}^${b} mod ${m} = ${r}, dengan ${bits.length - 1 + used.length} perkalian, bukan ${b}.`, bits.length, true)
  return r
}
