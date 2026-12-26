/** Trial division up to the square root of what is left. */
import { ask } from '../../engine/run.ts'
import type { Step } from '../../engine/types.ts'

/** Returns the number of divisors of n. */
export function* countDivisors(n: number): Generator<Step, number> {
  /** What is left after each division, with the divisor that was used. */
  const left: { value: number; by: string }[] = [{ value: n, by: 'n' }]
  const factors: [number, number][] = []
  const now = () => left[left.length - 1].value
  // Every division at least halves n, so this many cells are always enough.
  const slots = 1 + Math.floor(Math.log2(n))
  const power = ([p, e]: [number, number]) => (e > 1 ? `${p}^${e}` : `${p}`)

  const show = (line: string, note: string, hot = -1): Step => ({
    line,
    note,
    panels: [
      { kind: 'array', label: 'Sisa n setelah tiap pembagian (di bawahnya: dibagi berapa)', slots, cells: left.map((l, i) => ({ id: i, text: l.value, sub: l.by, tone: i === left.length - 1 ? 'active' : undefined })) },
      { kind: 'array', label: 'Faktor prima (di bawahnya: pangkat)', slots: 5, cells: factors.map(([p, e]) => ({ id: p, text: p, sub: e, tone: p === hot ? 'candidate' : 'done' })) },
    ],
  })

  yield show('init', `Cari faktor prima ${n}. Coba pembagi dari yang terkecil.`)
  let p = 2
  for (; p * p <= now(); p++) {
    const tried = p
    while (now() % p && p * p <= now()) p++
    if (p > tried) yield show('try', p - tried === 1 ? `${tried} tidak membagi ${now()}.` : `${tried} sampai ${p - 1} tidak ada yang membagi ${now()}.`)
    if (p * p > now()) break
    const before = now()
    let e = 0
    for (let x = before; x % p === 0; x /= p) e++
    yield {
      ...show('try', `${p} membagi ${before}.`),
      ask: ask(`${before} habis dibagi ${p}. Berapa kali bisa dibagi berturut-turut?`, e, [e + 1, e - 1, e + 2, 1].filter((c) => c > 0), `${before} = ${power([p, e])} × ${before / p ** e}, dan ${before / p ** e} tidak lagi habis dibagi ${p}.`),
    }
    factors.push([p, e])
    for (let k = 0; k < e; k++) left.push({ value: now() / p, by: `: ${p}` })
    yield show('divide', `Dibagi ${p} sebanyak ${e} kali, sisanya ${now()}.`, p)
  }
  const rest = now()
  if (rest > 1) {
    yield {
      ...show('try', `Sekarang ${p} × ${p} = ${p * p}, lebih besar dari sisa ${rest}.`),
      ask: ask(`Sisanya ${rest}, dan semua bilangan di bawah ${p} sudah dicoba. Apa berikutnya?`, `Berhenti: ${rest} pasti prima`, [`Lanjut mencoba ${p}`, `Berhenti: ${rest} dibuang`], `Kalau ${rest} bisa dipecah, salah satu faktornya paling besar √${rest}, dan itu pasti sudah ditemukan.`),
    }
    factors.push([rest, 1])
    yield show('rest', `${rest} adalah faktor prima terakhir.`, rest)
  }
  yield show('end', `${n} = ${factors.map(power).join(' × ')}.`)
  const count = factors.reduce((s, [, e]) => s * (e + 1), 1)
  yield show('count', `Tiap prima boleh dipakai 0 sampai sebanyak pangkatnya: ${factors.map(([, e]) => `(${e} + 1)`).join(' × ')} = ${count} pembagi.`)
  return count
}
