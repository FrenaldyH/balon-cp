/** Burnside for rotations of a necklace. For every rotation, count the colourings it leaves unchanged. */
import { ellipse } from '../../engine/layout.ts'
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
const TONES: (Tone | undefined)[] = ['active', 'candidate', 'done', undefined]

/** Returns the number of different necklaces with n beads and k colours. */
export function* necklaces(n: number, k: number): Generator<Step, number> {
  const beads = Array.from({ length: n }, (_, i) => i)
  const pos = ellipse(beads)
  const fixed: number[] = []

  /** `r` is the rotation. With `split`, beads of one group share a letter and, for few groups, a colour. */
  const show = (line: string, note: string, r: number, split = false): Step => {
    const g = r < 0 ? n : gcd(r, n)
    return {
      line,
      note,
      panels: [
        {
          kind: 'graph',
          label: r > 0 ? `Putar ${r} langkah. Panah = manik ini pindah ke tempat manik itu` : 'Kalung',
          directed: true,
          nodes: beads.map((v) => ({ id: v, ...pos.get(v)!, text: split ? 'ABCDEFGH'[v % g] : '', tone: split && g <= 4 ? TONES[v % g] : undefined })),
          edges: r > 0 ? beads.map((v) => ({ from: v, to: (v + r) % n })) : [],
        },
        { kind: 'array', label: 'Pewarnaan yang tidak berubah oleh tiap putaran (angka kecil = langkah)', slots: n, cells: fixed.map((v, i) => ({ id: i, text: v, sub: i, tone: i === r ? 'active' : 'done' })) },
      ],
    }
  }

  yield show('start', `Ada ${k}^${n} = ${k ** n} pewarnaan, tetapi yang hanya berbeda putaran dianggap sama. Periksa tiap putaran.`, -1)
  for (const r of beads) {
    const g = gcd(r, n)
    if (r) {
      yield {
        ...show('rotate', `Putar ${r} langkah. Supaya kalungnya terlihat sama, manik yang dihubungkan panah harus sewarna.`, r),
        ask: ask(`Berapa kelompok manik yang warnanya bisa dipilih bebas?`, g, [n / g, r, n, g + 1].filter((c) => c <= n), g === 1 ? `Mengikuti panah dari satu manik melewati semuanya, jadi hanya ada 1 kelompok: gcd(${r}, ${n}) = 1.` : `Mengikuti panah dari satu manik kembali setelah ${n / g} manik. ${n} / ${n / g} = ${g} kelompok, yaitu gcd(${r}, ${n}).`),
      }
    }
    fixed.push(k ** g)
    yield show('fixed', r ? `${g} kelompok, masing-masing ${k} warna: ${k}^${g} = ${k ** g} pewarnaan tidak berubah.` : `Tanpa putaran, semua ${k}^${n} = ${k ** n} pewarnaan tidak berubah.`, r, true)
  }
  const sum = fixed.reduce((s, v) => s + v, 0)
  yield show('end', `Rata-ratanya: ${fixed.join(' + ')} = ${sum}, dibagi ${n} putaran = ${sum / n} kalung berbeda.`, -1)
  return sum / n
}
