/** Previous smaller element with an increasing stack. */
import { ask } from '../../engine/run.ts'
import type { Cell, Step, Tone } from '../../engine/types.ts'

export function* previousSmaller(a: number[]): Generator<Step, number[]> {
  const ans = a.map(() => -1)
  const st: number[] = []
  const dropped = new Set<number>()

  /** Draws the current state. `now` is the element being processed, `popping` the one leaving. */
  const show = (line: string, note: string, now = -1, popping = -1, solved = now - 1): Step => {
    const tone = (i: number): Tone | undefined =>
      i === now ? 'active' : i === popping || dropped.has(i) ? 'discard' : st.includes(i) ? 'candidate' : undefined
    const cell = (i: number): Cell => ({ id: i, text: a[i], tone: tone(i), sub: i })
    return {
      line,
      note,
      panels: [
        { kind: 'array', label: 'Array a', bars: true, cells: a.map((_, i) => cell(i)) },
        { kind: 'array', label: 'Stack (kanan = atas)', slots: a.length, cells: st.map(cell) },
        {
          kind: 'array',
          label: 'Indeks elemen lebih kecil terdekat di kiri',
          cells: a.map((_, i) => ({ id: i, text: i <= solved ? ans[i] : '', tone: i <= solved ? 'done' : undefined })),
        },
      ],
    }
  }

  yield show('loop', 'Untuk setiap elemen, kita cari elemen lebih kecil terdekat di sebelah kirinya.')
  for (let i = 0; i < a.length; i++) {
    const pops = st.filter((j) => a[j] >= a[i]).length
    yield {
      ...show('loop', `Elemen ${a[i]} masuk. Bandingkan dengan puncak stack.`, i),
      ask: st.length
        ? ask(
            `${a[i]} datang. Berapa elemen yang akan dibuang dari stack?`,
            pops,
            [pops + 1, pops === 0 ? 2 : pops - 1, st.length].filter((v) => v <= Math.max(2, st.length)),
            pops
              ? `Semua yang nilainya ≥ ${a[i]} dibuang: bagi elemen berikutnya, ${a[i]} lebih dekat dan tidak lebih besar.`
              : `Puncak stack bernilai ${a[st[st.length - 1]]}, lebih kecil dari ${a[i]}, jadi tidak ada yang dibuang.`,
          )
        : undefined,
    }
    while (st.length && a[st[st.length - 1]] >= a[i]) {
      const top = st[st.length - 1]
      yield show('pop', `${a[top]} ≥ ${a[i]}, jadi ${a[top]} tidak akan pernah menjadi jawaban lagi. Buang.`, i, top)
      st.pop()
      dropped.add(top)
    }
    if (st.length) {
      const top = st[st.length - 1]
      ans[i] = top
      yield show('answer', `Puncak stack sekarang ${a[top]} (indeks ${top}): itulah jawaban untuk ${a[i]}.`, i, -1, i)
    } else {
      yield show('answer', `Stack kosong: tidak ada yang lebih kecil di kiri ${a[i]}, jawabannya −1.`, i, -1, i)
    }
    st.push(i)
    yield show('push', `${a[i]} masuk ke stack sebagai kandidat untuk elemen berikutnya.`, i, -1, i)
  }
  yield show('end', `Selesai. Tiap elemen masuk sekali dan keluar paling banyak sekali, jadi totalnya O(n).`, -1, -1, a.length)
  return ans
}
