/** Chinese remainder theorem: walk with the steps of the first rule until the second one also fits. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

export type Rule = [r: number, m: number]
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)

/** Returns the smallest x >= 0 that fits every rule x = r (mod m), or -1. */
export function* crt(rules: Rule[]): Generator<Step, number> {
  const text = ([r, m]: Rule) => `x ≡ ${r} (mod ${m})`
  const width = Math.max(...rules.slice(1).map(([, m]) => m))
  let [x, m] = rules[0]

  /** `tried` numbers have been looked at, the last one is the current one. `next` is the rule being joined. */
  const show = (line: string, note: string, next: number, tried: number[], good?: boolean): Step => ({
    line,
    note,
    panels: [
      { kind: 'array', label: 'Sisa yang diminta (di bawahnya: modulus)', cells: rules.map(([r, mod], i) => ({ id: i, text: r, sub: mod, tone: i === next ? 'active' : i < next || next < 0 ? 'done' : undefined })) },
      {
        kind: 'array',
        label: next > 0 ? `Calon x (di bawahnya: sisa modulo ${rules[next][1]})` : 'Calon x',
        slots: width,
        cells: tried.map((v, i) => ({ id: i, text: v, sub: next > 0 ? v % rules[next][1] : ' ', tone: (i < tried.length - 1 ? 'discard' : good ? 'done' : 'candidate') as Tone })),
      },
    ],
  })

  yield show('jump', `Mulai dari syarat pertama: ${text(rules[0])}. Semua jawabannya ${x}, ${x + m}, ${x + 2 * m}, …`, 0, [x], true)
  for (let i = 1; i < rules.length; i++) {
    const [r, n] = rules[i]
    const g = gcd(m, n)
    if ((r - x) % g) {
      yield show('clash', `Syarat ini bentrok: ${m} dan ${n} sama-sama habis dibagi ${g}, tetapi ${x} dan ${r} bersisa berbeda modulo ${g}.`, i, [x])
      return -1
    }
    const tried = [x]
    yield {
      ...show('jump', `Gabungkan dengan ${text([r, n])}. Sekarang x = ${x}, sisanya ${x % n}.`, i, [...tried], x % n === r),
      ask: ask(`Kita mau mengubah sisa modulo ${n} tanpa merusak syarat yang sudah dipenuhi. x boleh melompat sejauh berapa?`, m, [1, n, m + n], `Menambah kelipatan ${m} tidak mengubah sisa modulo ${m}, jadi syarat sebelumnya tetap terpenuhi.`),
    }
    while (x % n !== r) {
      x += m
      tried.push(x)
      yield show('jump', x % n === r ? `${x} bersisa ${r} modulo ${n}. Cocok setelah ${tried.length - 1} lompatan. Rumus di kode langsung memberi banyaknya lompatan ini.` : `${x} bersisa ${x % n} modulo ${n}, bukan ${r}. Lompat lagi.`, i, [...tried], x % n === r)
    }
    const lcm = (m / g) * n
    yield {
      ...show('jump', `x = ${x} memenuhi keduanya.`, i, [...tried], true),
      ask: ask(`${x} memenuhi modulo ${m} dan modulo ${n}. Jawaban berikutnya berjarak berapa?`, lcm, [m + n, m * n, m, n], `Jaraknya harus kelipatan ${m} dan ${n} sekaligus. Yang terkecil KPK-nya, ${lcm}.`),
    }
    m = lcm
    yield show('join', `Dua syarat menjadi satu: ${text([x, m])}.`, i + 1 < rules.length ? i : -1, [x], true)
  }
  return x
}
