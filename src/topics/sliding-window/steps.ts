/** Largest value of every window, with a deque of candidates. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Returns the largest value of each window of length k, from left to right. */
export function* windowMax(a: number[], k: number): Generator<Step, number[]> {
  let dq: number[] = []
  const best: number[] = []
  const name = (i: number) => `a[${i}] = ${a[i]}`

  /** `i` is the right end of the window. */
  const show = (line: string, note: string, i: number, tone?: Tone): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'array',
        label: 'Array. Yang di luar jendela bergaris putus',
        pointers: i < 0 ? [] : [{ at: Math.max(0, i - k + 1), label: 'kiri' }, { at: i, label: 'kanan' }],
        cells: a.map((v, j) => ({ id: j, text: v, sub: j, tone: i >= 0 && (j > i || j <= i - k) ? 'discard' : j === i ? 'active' : dq.includes(j) ? 'candidate' : undefined })),
      },
      {
        kind: 'array',
        label: 'Deque calon terbesar, depan di kiri (angka kecil = indeks)',
        slots: k,
        cells: dq.map((j, at) => ({ id: j, text: a[j], sub: j, tone: j === i ? 'active' : at === 0 ? tone : 'candidate' })),
      },
      { kind: 'array', label: 'Terbesar tiap jendela', slots: a.length - k + 1, cells: best.map((v, j) => ({ id: j, text: v, tone: 'done' })) },
    ],
  })

  yield show('init', `Cari nilai terbesar di tiap jendela sepanjang ${k}, tanpa menghitung ulang dari nol.`, -1)
  for (const [i, x] of a.entries()) {
    const old = dq[0]
    if (old !== undefined && old <= i - k) {
      dq = dq.slice(1)
      yield show('expire', `Indeks ${old} sudah di luar jendela, jadi ${a[old]} keluar dari depan.`, i, 'candidate')
    }
    const beaten = dq.filter((j) => a[j] <= x)
    if (dq.length) {
      const left = dq.length - beaten.length
      yield {
        ...show('pop', `${x} masuk dari kanan. Bandingkan dengan deque, mulai dari belakang.`, i, 'candidate'),
        ask: ask(
          `${x} masuk. Berapa calon yang dibuang dari belakang deque?`,
          beaten.length,
          [dq.length, beaten.length + 1, beaten.length - 1, 0].filter((c) => c >= 0 && c <= dq.length),
          beaten.length
            ? `Calon yang tidak lebih besar dari ${x} keluar lebih dulu dari jendela, jadi tidak akan pernah menang lagi. Tersisa ${left}.`
            : `Calon paling belakang masih lebih besar dari ${x}, jadi semuanya bertahan.`,
        ),
      }
    }
    dq = [...dq.slice(0, dq.length - beaten.length), i]
    yield show('push', beaten.length ? `${beaten.map((j) => a[j]).join(', ')} dibuang: ${x} tidak lebih kecil dan bertahan lebih lama.` : `${x} masuk di belakang: ia bisa menang nanti, setelah yang di depannya keluar.`, i, 'candidate')
    if (i >= k - 1) {
      best.push(a[dq[0]])
      yield show('best', `Yang paling depan selalu yang terbesar: ${name(dq[0])}.`, i, 'done')
    }
  }
  yield show('end', `Selesai: ${best.length} jendela. Tiap indeks masuk deque sekali dan keluar paling banyak sekali.`, -1)
  return best
}
