/** Lower bound with an open interval (l, r). */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

export function* lowerBound(a: number[], x: number): Generator<Step, number> {
  let l = -1
  let r = a.length

  const show = (line: string, note: string, m = -1, end = false): Step => {
    const tone = (i: number): Tone | undefined => {
      if (i === m) return 'active'
      if (end) return i === r ? 'done' : 'discard'
      return i > l && i <= r ? 'candidate' : 'discard'
    }
    return {
      line,
      note,
      panels: [
        {
          kind: 'array',
          label: `Cari elemen pertama yang ≥ ${x}`,
          cells: a.map((v, i) => ({ id: i, text: v, tone: tone(i), sub: i })),
          pointers: [
            { at: l, label: 'l' },
            { at: r, label: 'r' },
            ...(m >= 0 ? [{ at: m, label: 'm' }] : []),
          ],
        },
      ],
    }
  }

  yield show('loop', `l dan r mulai di luar array. Janji yang dijaga: semua sampai l bernilai < ${x}, semua dari r bernilai ≥ ${x}.`)
  while (r - l > 1) {
    const m = l + Math.floor((r - l) / 2)
    const less = a[m] < x
    yield {
      ...show('mid', `Periksa tengahnya: a[${m}] = ${a[m]}.`, m),
      ask: ask(
        `a[${m}] = ${a[m]}, sedangkan yang dicari ≥ ${x}. Apa yang terjadi?`,
        less ? 'l pindah ke m' : 'r pindah ke m',
        [less ? 'r pindah ke m' : 'l pindah ke m', 'Pencarian selesai'],
        less
          ? `${a[m]} < ${x}, dan array urut, jadi semua di kiri m juga < ${x}. Setengah kiri gugur.`
          : `${a[m]} ≥ ${x}, jadi m bisa jadi jawaban, dan semua di kanannya kalah dekat. Tetap cari yang lebih kiri.`,
      ),
    }
    if (less) {
      l = m
      yield show('right', `${a[m]} < ${x}: jawabannya di kanan m. l pindah ke ${m}.`)
    } else {
      r = m
      yield show('left', `${a[m]} ≥ ${x}: m menjadi kandidat terbaik. r pindah ke ${m}.`)
    }
  }
  yield show(
    'end',
    r < a.length ? `l dan r bersebelahan. Jawabannya r = ${r}, nilainya ${a[r]}.` : `l dan r bersebelahan, dan r = n: tidak ada elemen ≥ ${x}.`,
    -1,
    true,
  )
  return r
}
