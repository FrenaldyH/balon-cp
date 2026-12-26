/** Euler's totient: cross out the multiples of every prime of n and count what is left. */
import { ask } from '../../engine/run.ts'
import type { Step } from '../../engine/types.ts'

/** Returns how many of 1..n are coprime to n. */
export function* phi(n: number): Generator<Step, number> {
  let rest = n
  let left = n
  const gone = new Map<number, number>()
  const show = (line: string, note: string, p = 0, end = false): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'grid',
        label: `Angka 1 sampai ${n}. Yang dicoret punya faktor yang sama dengan ${n}`,
        cols: 8,
        cells: Array.from({ length: n }, (_, i) => i + 1).map((x) => ({ id: x, text: x, tone: p && gone.get(x) === p ? 'active' : gone.has(x) ? 'discard' : end ? 'done' : undefined })),
      },
      {
        kind: 'array',
        label: 'Isi n dan left di program',
        cells: [
          { id: 'rest', text: rest, sub: 'n', tone: line === 'divide' ? 'active' : undefined },
          { id: 'left', text: left, sub: 'left', tone: line === 'cut' || line === 'last' ? 'active' : end ? 'done' : undefined },
        ],
      },
    ],
  })
  /** Crosses out the multiples of p. */
  function* cut(line: string, p: number): Generator<Step> {
    const before = left
    left -= left / p
    for (let x = p; x <= n; x += p) if (!gone.has(x)) gone.set(x, p)
    yield show(line, `Coret kelipatan ${p}. Dari ${before} yang belum dicoret, tepat 1 dari tiap ${p} adalah kelipatannya: ${before} − ${before / p} = ${left}.`, p)
  }
  const guess = (p: number) =>
    ask(`${left} angka belum dicoret. Berapa yang tersisa setelah kelipatan ${p} dicoret?`, left - left / p, [left - Math.floor(n / p), left - p, left / p, left - 1].filter((x) => x >= 0), `Tepat 1 dari tiap ${p} yang tersisa adalah kelipatan ${p}. Yang sudah dicoret sebelumnya tidak dihitung dua kali.`)

  yield show('start', `Berapa angka dari 1 sampai ${n} yang tidak punya faktor bersama dengan ${n}? Mulai dari ${n}, lalu coret.`)
  for (let p = 2; p * p <= rest; p++) {
    if (rest % p) {
      yield show('skip', `${p} bukan faktor dari ${rest}. Lewati.`)
      continue
    }
    while (rest % p === 0) rest /= p
    yield { ...show('divide', `${p} adalah faktor prima. Bagi sampai habis, sisa n = ${rest}. Berapa kali pun ${p} muncul, kelipatannya cukup dicoret sekali.`), ask: guess(p) }
    yield* cut('cut', p)
  }
  if (rest > 1) {
    yield { ...show('last', `Sisa ${rest} tidak punya faktor sampai akarnya, jadi ${rest} sendiri prima.`), ask: guess(rest) }
    yield* cut('last', rest)
  }
  yield show('end', `φ(${n}) = ${left}. Yang biru tidak punya faktor bersama dengan ${n}.`, 0, true)
  return left
}
