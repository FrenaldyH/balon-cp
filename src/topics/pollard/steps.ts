/** Miller-Rabin with base 2, then Pollard rho, for n below 1000. */
import { ask } from '../../engine/run.ts'
import type { ArrayPanel, GraphPanel, Step, Tone } from '../../engine/types.ts'

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)

/** Prime factors by trial division, smallest first. Only used to draw the hidden loop and to finish the split. */
export function primesOf(n: number): number[] {
  const out: number[] = []
  for (let p = 2; n > 1; p++)
    while (n % p === 0) {
      out.push(p)
      n /= p
    }
  return out
}

/** Squares of 2^d modulo n, up to the last one that Miller-Rabin looks at. Base 2 alone is exact below 2047. */
export function squares(n: number): { d: number; twos: number; list: number[]; prime: boolean } {
  let [d, twos] = [n - 1, 0]
  while (d % 2 === 0) {
    d /= 2
    twos++
  }
  let x = 1
  for (let i = 0; i < d; i++) x = (x * 2) % n
  const list = [x]
  while (list.length < twos && x !== n - 1 && !(list.length === 1 && x === 1)) list.push((x = (x * x) % n))
  return { d, twos, list, prime: x === n - 1 || list[0] === 1 }
}

/** All steps of the walk x -> x² + c from 2 until the gcd is no longer 1. */
function walk(n: number, c: number) {
  const next = (v: number) => (v * v + c) % n
  const steps: { x: number; y: number; d: number }[] = []
  let [x, y, d] = [2, 2, 1]
  while (d === 1) {
    x = next(x)
    y = next(next(y))
    d = gcd(Math.abs(x - y), n)
    steps.push({ x, y, d })
  }
  return steps
}

/** Returns the largest prime factor of an odd n, 9 <= n < 1000. */
export function* pollard(n: number): Generator<Step, number> {
  const primes = primesOf(n)
  const largest = primes[primes.length - 1]
  const p = primes[0]
  const { d, twos, list, prime } = squares(n)

  // The first c whose walk finds a proper divisor.
  let c = 1
  while (!prime && walk(n, c).at(-1)!.d === n) c++

  // The same walk modulo p, which the real code never sees: a tail that runs into a loop.
  const small = [2 % p]
  const nextSmall = (v: number) => (v * v + c) % p
  while (!small.includes(nextSmall(small[small.length - 1]))) small.push(nextSmall(small[small.length - 1]))
  const tail = small.indexOf(nextSmall(small[small.length - 1]))
  const loop = small.length - tail
  const radius = loop < 2 ? 0 : Math.max(48, (loop * 64) / (2 * Math.PI))
  const place = (i: number) => {
    const angle = Math.PI + (2 * Math.PI * (i - tail)) / loop
    return i < tail ? { x: 48 + 64 * i, y: 140 } : { x: Math.round(48 + 64 * tail + radius + radius * Math.cos(angle)), y: Math.round(140 + radius * Math.sin(angle)) }
  }

  const test = (seen: number, tone?: Tone): ArrayPanel => ({
    kind: 'array',
    label: `Miller-Rabin untuk ${n}: 2^${d}, lalu dikuadratkan terus`,
    slots: twos,
    cells: list.slice(0, seen).map((x, i) => ({ id: i, text: x === n - 1 ? '−1' : x, tone: i === seen - 1 ? (tone ?? 'active') : undefined })),
  })
  const rho = (now: { x: number; y: number } | null, met = false): GraphPanel => ({
    kind: 'graph',
    label: `Diintip: deret yang sama modulo ${p}. Kode tidak tahu angka ${p} ini`,
    directed: true,
    nodes: small.map((v, i) => {
      const who = now ? [now.x % p === v ? 'x' : '', now.y % p === v ? 'y' : ''].filter(Boolean).join('=') : ''
      return { id: i, ...place(i), text: String(v), sub: who || undefined, tone: (who === 'x=y' ? (met ? 'done' : 'active') : who === 'x' ? 'active' : who === 'y' ? 'candidate' : undefined) as Tone | undefined }
    }),
    edges: small.map((_, i) => ({ from: i, to: i + 1 < small.length ? i + 1 : tail })).filter((e) => e.from !== e.to),
  })
  const numbers = (now: { x: number; y: number; d: number } | null): ArrayPanel => ({
    kind: 'array',
    label: `Deret v → v² + ${c} modulo ${n}`,
    slots: 4,
    cells: (now ? [now.x, now.y, Math.abs(now.x - now.y), now.d] : [2, 2, '', '']).map((t, i) => ({
      id: i,
      text: t,
      sub: ['x', 'y', '|x−y|', 'FPB'][i],
      tone: !now ? undefined : i === 0 ? 'active' : i === 1 ? 'candidate' : i === 3 && now.d > 1 ? 'done' : undefined,
    })),
  })
  const show = (line: string, note: string, seen: number, tone?: Tone, now: { x: number; y: number; d: number } | null = null): Step => ({
    line,
    note,
    panels: prime ? [test(seen, tone)] : [test(seen, tone), rho(now, !!now && now.d > 1), numbers(now)],
  })

  yield show('twos', `Apakah ${n} prima? Tulis ${n} − 1 = ${d} × 2^${twos}. Jika ${n} prima, deret kuadrat dari 2^${d} harus berakhir di 1, dan tepat sebelum 1 pasti ada −1 (atau semuanya 1).`, 0)
  for (let i = 1; i <= list.length; i++) {
    const x = list[i - 1]
    const last = i === list.length
    const s = show(i === 1 ? 'first' : 'square', i === 1 ? `2^${d} modulo ${n} = ${x}${x === n - 1 ? ', yaitu −1' : ''}.` : `Kuadratkan: ${list[i - 2]}² modulo ${n} = ${x}${x === n - 1 ? ', yaitu −1' : ''}.`, i)
    if (last)
      s.ask = ask(
        x === n - 1 ? `Deretnya bertemu −1. Apa artinya?` : list[0] === 1 ? 'Deretnya langsung 1. Apa artinya?' : `Sudah ${twos} angka, dan −1 tidak pernah muncul. Apa artinya?`,
        prime ? 'Lolos uji untuk basis 2' : 'Pasti bukan prima',
        ['Lolos uji untuk basis 2', 'Pasti bukan prima'],
        prime ? 'Semua bilangan prima bersikap seperti ini. Beberapa bilangan lain juga, karena itu kodenya memakai 12 basis.' : 'Bilangan prima tidak mungkin begini, untuk basis apa pun.',
      )
    yield s
  }
  if (prime) {
    yield show('prime', `Lolos. Untuk n di bawah 2047, basis 2 saja sudah cukup, jadi ${n} pasti prima.`, list.length, 'done')
    return n
  }
  yield show('composite', `${n} pasti bukan prima, walau kita belum tahu satu pun faktornya. Sekarang Pollard rho mencarinya.`, list.length, 'discard')

  yield show('rho', `${c > 1 ? `Dengan c = 1 semua faktor bertemu bersamaan, jadi gunakan c = ${c}. ` : ''}Deret v² + ${c} modulo ${p} hanya punya ${p} nilai, jadi pasti berputar, bentuknya seperti huruf ρ. x dan y mulai dari 2.`, list.length, 'discard')
  let g = 1
  for (const now of walk(n, c)) {
    g = now.d
    const s = show('walk', `x maju satu langkah ke ${now.x}, y maju dua langkah ke ${now.y}. Selisihnya ${Math.abs(now.x - now.y)}, dan FPB-nya dengan ${n} adalah ${g}.`, list.length, 'discard', now)
    if (g > 1)
      s.ask = ask(
        `FPB(${Math.abs(now.x - now.y)}, ${n}) = ${g}. Mengapa ini terjadi?`,
        `x dan y sama modulo ${g}`,
        [`x dan y sama modulo ${n}`, `${g} kebetulan terpilih`],
        `Selisihnya habis dibagi ${g}. Di putaran modulo ${p}, yang cepat menyusul yang lambat.`,
      )
    yield s
  }
  const done = { ...walk(n, c).at(-1)! }
  yield show('found', `Dapat pembagi ${g}: ${n} = ${g} × ${n / g}.`, list.length, 'discard', done)
  yield show('both', `Ulangi untuk ${g} dan ${n / g} sampai semuanya prima: ${n} = ${primes.join(' × ')}. Yang terbesar ${largest}.`, list.length, 'discard', done)
  return largest
}
