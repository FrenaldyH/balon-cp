/** Binomial coefficients from factorials and inverse factorials, modulo 101 so the numbers stay short. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

export const P = 101

/** Returns C(n, k) mod 101. */
export function* choose(n: number, k: number): Generator<Step, number> {
  const f = [1]
  const g = new Map<number, number>()
  const all = Array.from({ length: n + 1 }, (_, i) => i)

  const show = (line: string, note: string, tf: (i: number) => Tone | undefined, tg: (i: number) => Tone | undefined): Step => ({
    line,
    note,
    panels: [
      { kind: 'array', label: `f[i] = i! mod ${P}`, cells: all.map((i) => ({ id: i, text: f[i] ?? '', sub: i, tone: tf(i) })) },
      { kind: 'array', label: `g[i] = invers dari i! mod ${P}`, cells: all.map((i) => ({ id: i, text: g.get(i) ?? '', sub: i, tone: tg(i) })) },
    ],
  })
  const none = () => undefined

  yield show('init', `Memilih ${k} dari ${n}: n! / (k! · (n − k)!). Siapkan dulu semua faktorial dan inversnya.`, (i) => (i ? undefined : 'done'), none)
  for (let i = 1; i <= n; i++) {
    const value = (f[i - 1] * i) % P
    if (i > 1) {
      yield {
        ...show('fact', `${i}! = ${i - 1}! × ${i}.`, (j) => (j === i ? 'active' : j === i - 1 ? 'candidate' : undefined), none),
        ask: ask(`${i - 1}! bersisa ${f[i - 1]} modulo ${P}. Berapa ${i}! modulo ${P}?`, value, [(f[i - 1] + i) % P, (f[i - 1] * (i + 1)) % P, f[i - 1]], `${f[i - 1]} × ${i} mod ${P} = ${value}.`),
      }
    }
    f.push(value)
  }
  yield show('fact', 'Semua faktorial siap, masing-masing satu perkalian.', () => 'done', none)

  const inverse = Array.from({ length: P }, (_, x) => x).find((x) => (x * f[n]) % P === 1)!
  g.set(n, inverse)
  yield show('inverse', `Hanya satu invers yang dihitung dengan fast power: ${f[n]}^${P - 2} mod ${P} = ${inverse}.`, (i) => (i === n ? 'candidate' : undefined), (i) => (i === n ? 'active' : undefined))
  for (let i = n; i > 0; i--) {
    g.set(i - 1, (g.get(i)! * i) % P)
    if (i === n) yield show('back', `Mundur satu: 1/${i - 1}! = ${i} × 1/${i}!, jadi ${g.get(i)} × ${i} mod ${P} = ${g.get(i - 1)}.`, none, (j) => (j === i - 1 ? 'active' : j === i ? 'candidate' : undefined))
  }
  yield show('back', 'Dengan cara yang sama, semua invers terisi dari kanan ke kiri.', none, () => 'done')

  const cells = (a: string, b: string, c: string) => `${a} × ${b} × ${c}`
  yield {
    ...show('ask', `Sekarang hitung C(${n}, ${k}).`, none, none),
    ask: ask(
      `Sel mana yang dikalikan untuk C(${n}, ${k})?`,
      cells(`f[${n}]`, `g[${k}]`, `g[${n - k}]`),
      [cells(`f[${n}]`, `f[${k}]`, `f[${n - k}]`), cells(`g[${n}]`, `f[${k}]`, `f[${n - k}]`), cells(`f[${n}]`, `g[${k}]`, `g[${n}]`)].filter((o) => k < n || !o.endsWith(`g[${n}]`)),
      `n! di atas memakai f, dan dua faktorial di bawah memakai g, karena membagi berarti mengalikan dengan invers.`,
    ),
  }
  const value = (((f[n] * g.get(k)!) % P) * g.get(n - k)!) % P
  yield show('choose', `${f[n]} × ${g.get(k)} × ${g.get(n - k)} mod ${P} = ${value}.`, (i) => (i === n ? 'active' : undefined), (i) => (i === k || i === n - k ? 'active' : undefined))
  return value
}
