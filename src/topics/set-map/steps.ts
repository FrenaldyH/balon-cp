/** Two values with a given sum, using a map from value to index. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Returns the first index that has a partner on its left, or -1. */
export function* findPair(a: number[], x: number): Generator<Step, number> {
  const seen = new Map<number, number>()

  const show = (line: string, note: string, now = -1, key?: number, hit = false): Step => {
    const tone = (i: number): Tone | undefined => (hit && (i === now || i === seen.get(key!)) ? 'done' : i === now ? 'active' : undefined)
    return {
      line,
      note,
      panels: [
        { kind: 'array', label: `Array a, target ${x}`, cells: a.map((v, i) => ({ id: i, text: v, sub: i, tone: tone(i) })) },
        {
          kind: 'array',
          label: 'Map: nilai yang sudah lewat, selalu urut (di bawahnya: indeks)',
          slots: a.length,
          cells: [...seen].toSorted((p, q) => p[0] - q[0]).map(([v, i]) => ({ id: v, text: v, sub: i, tone: v === key ? (hit ? 'done' : 'active') : 'candidate' })),
        },
      ],
    }
  }

  yield show('find', `Cari dua elemen yang jumlahnya ${x}. Untuk tiap elemen, tanyakan ke map: pasangannya sudah pernah lewat?`)
  for (let i = 0; i < a.length; i++) {
    const need = x - a[i]
    const found = seen.has(need)
    yield {
      ...show('find', `a[${i}] = ${a[i]}. Pasangannya harus bernilai tertentu. Ada di map?`, i),
      ask: ask(`a[${i}] = ${a[i]} dan targetnya ${x}. Nilai apa yang dicari di map?`, need, [a[i], x, x + a[i]], `${x} − ${a[i]} = ${need}. ${found ? 'Nilai itu ada di map.' : 'Nilai itu tidak ada di map.'}`),
    }
    if (found) {
      yield show('hit', `${need} ada di map, dari indeks ${seen.get(need)}. ${need} + ${a[i]} = ${x}, selesai.`, i, need, true)
      return i
    }
    seen.set(a[i], i)
    yield show('insert', `${need} belum ada. Simpan ${a[i]} di map, siapa tahu dibutuhkan elemen berikutnya.`, i, a[i])
  }
  yield show('end', `Array habis: tidak ada pasangan yang jumlahnya ${x}.`)
  return -1
}
