/** AND, OR and XOR of two numbers, one bit at a time. */
import { ask } from '../../engine/run.ts'
import type { Step } from '../../engine/types.ts'

export const BITS = 6

/** Returns [a & b, a | b, a ^ b]. */
export function* combine(a: number, b: number): Generator<Step, [number, number, number]> {
  const done: number[] = []
  const bit = (x: number, i: number) => (x >> i) & 1
  const order = Array.from({ length: BITS }, (_, k) => BITS - 1 - k)

  /** `now` is the column being worked on. Result cells stay empty until they are known. */
  const show = (line: string, note: string, now = -1): Step => {
    const input = (head: string, x: number) => ({ head, cells: order.map((i) => ({ id: i, text: bit(x, i), tone: i === now ? ('active' as const) : undefined })) })
    const output = (head: string, x: number) => ({ head, cells: order.map((i) => ({ id: i, text: done.includes(i) ? bit(x, i) : '', tone: done.includes(i) ? ('done' as const) : undefined })) })
    return {
      line,
      note,
      panels: [
        {
          kind: 'table',
          label: 'Judul kolom = nilai bit itu',
          corner: 'bit',
          columns: order.map((i) => String(1 << i)),
          rows: [input(`a = ${a}`, a), input(`b = ${b}`, b), output('AND', a & b), output('OR', a | b), output('XOR', a ^ b)],
        },
      ],
    }
  }
  const triple = (p: number, q: number) => `${p & q}, ${p | q}, ${p ^ q}`

  yield show('read', `Tulis kedua bilangan dalam basis dua. Tiap kolom dikerjakan sendiri, tanpa simpanan ke kolom lain.`)
  for (let i = 0; i < BITS; i++) {
    const [p, q] = [bit(a, i), bit(b, i)]
    yield {
      ...show('read', `Kolom bernilai ${1 << i}: a punya bit ${p}, b punya bit ${q}.`, i),
      ask: ask(
        `Bitnya ${p} dan ${q}. Apa hasil AND, OR, XOR?`,
        triple(p, q),
        [triple(1, 1), triple(1, 0), triple(0, 0), '1, 0, 1'],
        'AND bernilai 1 kalau keduanya 1. OR bernilai 1 kalau paling sedikit satu yang 1. XOR bernilai 1 kalau keduanya berbeda.',
      ),
    }
    done.push(i)
    yield show('write', `AND ${p & q}, OR ${p | q}, XOR ${p ^ q}.`, i)
  }
  yield show('end', `AND = ${a & b}, OR = ${a | b}, XOR = ${a ^ b}. Periksa: a + b = XOR + 2 × AND = ${a ^ b} + ${2 * (a & b)} = ${a + b}.`)
  return [a & b, a | b, a ^ b]
}
