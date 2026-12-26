/** Inverses of 1..p-1 modulo a prime, each from a smaller one. */
import { ask } from '../../engine/run.ts'
import type { Step } from '../../engine/types.ts'

/** Returns the inverse of a modulo the prime p. */
export function* inverseTable(p: number, a: number): Generator<Step, number> {
  const all = Array.from({ length: p - 1 }, (_, i) => i + 1)
  const inv = new Map<number, number>()

  const show = (line: string, note: string, now = -1, source = -1): Step => ({
    line,
    note,
    panels: [
      { kind: 'array', label: `Bilangan i, modulo ${p}`, cells: all.map((i) => ({ id: i, text: i, tone: i === now ? 'active' : i === source ? 'candidate' : undefined })) },
      { kind: 'array', label: `Inversnya: pasangan yang hasil kalinya 1 modulo ${p}`, cells: all.map((i) => ({ id: i, text: inv.get(i) ?? '', tone: i === now ? 'active' : i === source ? 'candidate' : inv.has(i) ? 'done' : undefined })) },
    ],
  })

  inv.set(1, 1)
  yield show('one', 'Invers dari 1 adalah 1. Yang lain dihitung dari yang lebih kecil.', 1)
  for (const i of all.slice(1)) {
    const [q, r] = [Math.floor(p / i), p % i]
    const from = inv.get(r)!
    const value = ((p - q) * from) % p
    yield {
      ...show('fill', `${p} = ${q} × ${i} + ${r}, jadi ${i} terhubung ke ${r}, yang inversnya sudah diketahui: ${from}.`, i, r),
      ask: ask(`Berapa invers dari ${i} modulo ${p}?`, value, [(q * from) % p, from, p - i, i].filter((c) => (c * i) % p !== 1), `(${p} − ${q}) × ${from} mod ${p} = ${value}. Periksa: ${i} × ${value} = ${i * value} = ${Math.floor((i * value) / p)} × ${p} + 1.`),
    }
    inv.set(i, value)
    yield show('fill', `(${p} − ${q}) × ${from} mod ${p} = ${value}. Memang ${i} × ${value} = ${i * value} bersisa 1.`, i, r)
  }
  yield show('end', `Selesai. Membagi dengan ${a} modulo ${p} sama dengan mengalikan dengan ${inv.get(a)}.`, a)
  return inv.get(a)!
}
