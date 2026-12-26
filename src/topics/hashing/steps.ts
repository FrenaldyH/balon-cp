/** Polynomial hash with tiny numbers: base 10 and modulus 97, so everything can be checked by hand. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

export const BASE = 10
export const MOD = 97

/** Compares the substrings of length `len` that start at i and j. Returns whether they are really equal. */
export function* sameSubstring(s: string, i: number, j: number, len: number): Generator<Step, boolean> {
  /** a = 1, b = 2, … */
  const code = (ch: string) => ch.charCodeAt(0) - 96
  const h = [0]
  let power = 1
  for (let k = 0; k < len; k++) power = (power * BASE) % MOD

  const show = (line: string, note: string, letter: (k: number) => Tone | undefined = () => undefined, prefix: (k: number) => Tone | undefined = () => undefined): Step => ({
    line,
    note,
    panels: [
      { kind: 'array', label: 'String (di bawahnya: nilai huruf, a = 1)', cells: [...s].map((ch, k) => ({ id: k, text: ch, sub: code(ch), tone: letter(k) })) },
      { kind: 'array', label: `h[i] = hash dari i huruf pertama, basis ${BASE}, modulo ${MOD}`, slots: s.length + 1, cells: h.map((v, k) => ({ id: k, text: v, sub: k, tone: prefix(k) })) },
    ],
  })

  yield show('init', `Anggap string sebagai bilangan basis ${BASE}, lalu ambil sisanya modulo ${MOD}. String kosong bernilai 0.`)
  for (const [k, ch] of [...s].entries()) {
    const old = h[k]
    const next = (old * BASE + code(ch)) % MOD
    yield {
      ...show('add', `Tambah huruf ${ch}, nilainya ${code(ch)}.`, (x) => (x === k ? 'active' : x < k ? 'candidate' : undefined), (x) => (x === k ? 'candidate' : undefined)),
      ask: ask(`h[${k}] = ${old}, huruf berikutnya bernilai ${code(ch)}. Berapa h[${k + 1}]?`, next, [(old + code(ch)) % MOD, (old * BASE) % MOD, (old + code(ch) * BASE) % MOD], `(${old} × ${BASE} + ${code(ch)}) mod ${MOD} = ${next}.`),
    }
    h.push(next)
  }
  yield show('add', `Semua awalan sudah punya hash. h[${s.length}] = ${h[s.length]} mewakili seluruh string.`, undefined, () => 'done')

  const got: number[] = []
  for (const l of [i, j]) {
    const value = (((h[l + len] - h[l] * power) % MOD) + MOD) % MOD
    const word = s.slice(l, l + len)
    yield {
      ...show('cut', `Potongan "${word}" mulai di ${l}. Ambil h[${l + len}], lalu buang bagian h[${l}] yang sudah tergeser ${len} huruf.`, (k) => (k >= l && k < l + len ? 'active' : k < l ? 'discard' : undefined), (k) => (k === l + len ? 'active' : k === l ? 'candidate' : undefined)),
      ask: ask(`Berapa hash dari "${word}"?`, value, [(h[l + len] - h[l] + MOD) % MOD, h[l + len], h[l]], `(${h[l + len]} − ${h[l]} × ${power}) mod ${MOD} = ${value}, dengan ${power} = ${BASE}^${len} mod ${MOD}.`),
    }
    got.push(value)
  }
  const equal = s.slice(i, i + len) === s.slice(j, j + len)
  const note =
    got[0] !== got[1]
      ? `${got[0]} dan ${got[1]} berbeda, jadi potongannya pasti berbeda.`
      : equal
        ? `Keduanya ${got[0]}: potongannya sama.`
        : `Keduanya ${got[0]}, padahal potongannya berbeda! Inilah tabrakan. Modulo ${MOD} terlalu kecil, karena itu kode aslinya memakai modulus sekitar 2·10¹⁸.`
  const inside = (k: number) => (k >= i && k < i + len) || (k >= j && k < j + len)
  yield show('same', note, (k) => (inside(k) ? (equal ? 'done' : 'active') : undefined))
  return equal
}
