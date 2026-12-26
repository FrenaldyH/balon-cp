/** Sieve of Eratosthenes. One step crosses out all multiples of one prime. */
import { ask } from '../../engine/run.ts'
import type { Step } from '../../engine/types.ts'

export function* sieve(n: number): Generator<Step, number[]> {
  const crossed: boolean[] = Array.from({ length: n + 1 }, (_, i) => i < 2)
  const numbers = Array.from({ length: n }, (_, i) => i + 1)

  /** Numbers up to `sure` are final: whatever is not crossed there is prime. */
  const show = (line: string, note: string, now = 0, fresh: number[] = [], sure = 1): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'grid',
        label: `Bilangan 1 sampai ${n}`,
        // Seven columns fit on a phone.
        cols: n <= 50 ? 7 : 10,
        cells: numbers.map((x) => ({
          id: x,
          text: x,
          tone: x === now ? 'active' : fresh.includes(x) ? 'candidate' : crossed[x] ? 'discard' : x <= sure ? 'done' : undefined,
        })),
      },
    ],
  })

  yield show('init', 'Anggap semua bilangan dari 2 sebagai prima, lalu coret yang terbukti bukan. 1 bukan prima.')
  let p = 2
  for (; p * p <= n; p++) {
    if (crossed[p]) {
      yield show('skip', `${p} sudah dicoret. Kelipatannya juga sudah, jadi lewati.`, p, [], p)
      continue
    }
    const step: Step = show('loop', `${p} belum dicoret, jadi ia prima. Coret kelipatannya.`, p, [], p)
    yield {
      ...step,
      ask: ask(
        `Pencoretan kelipatan ${p} cukup dimulai dari bilangan mana?`,
        p * p,
        [2 * p, p + 1, 10 * p],
        p === 2
          ? 'Dari 4 = 2 × 2, kelipatan 2 pertama setelah 2 sendiri.'
          : `Dari ${p} × ${p} = ${p * p}. Kelipatan yang lebih kecil punya faktor prima di bawah ${p}, jadi sudah dicoret.`,
      ),
    }
    const all: number[] = []
    for (let m = p * p; m <= n; m += p) all.push(m)
    const fresh = all.filter((m) => !crossed[m])
    for (const m of all) crossed[m] = true
    yield show(
      'mark',
      fresh.length < all.length
        ? `Coret ${p * p}, ${p * p + p}, dan seterusnya: ${all.length} bilangan, ${all.length - fresh.length} di antaranya sudah dicoret sebelumnya.`
        : `Coret ${all.slice(0, 3).join(', ')}${all.length > 3 ? ', dan seterusnya' : ''}: ${all.length} bilangan.`,
      p,
      fresh,
      p,
    )
  }
  const primes = numbers.filter((x) => !crossed[x])
  yield show('end', `${p} × ${p} = ${p * p} melewati ${n}, jadi berhenti. Yang tersisa pasti prima: ${primes.length} bilangan.`, 0, [], n)
  return primes
}
