/** KMP: first the prefix function of the pattern, then the search. The pattern slides under the text. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Returns every start position of p in t. */
export function* kmp(t: string, p: string): Generator<Step, number[]> {
  const pi: (number | '')[] = Array.from(p, () => '')
  const found: number[] = []

  interface View {
    text: string
    label: string
    /** Position being compared in `text`, and number of matched pattern characters before it. */
    i: number
    j: number
    /** Undefined while no comparison is being made. */
    match?: boolean
    piTone?: number
  }
  const show = (line: string, note: string, v: View): Step => {
    const tone = (isNow: boolean, isMatched: boolean): Tone | undefined =>
      isNow && v.match !== undefined ? (v.match ? 'done' : 'active') : isMatched ? 'candidate' : undefined
    return {
      line,
      note,
      panels: [
        {
          kind: 'text',
          label: v.label,
          slots: Math.max(t.length, p.length * 2 - 1),
          rows: [
            {
              label: v.text === t ? 'Teks' : 'Pola',
              shift: 0,
              cells: Array.from(v.text, (ch, k) => ({ id: k, text: ch, sub: k, tone: tone(k === v.i, k < v.i && k >= v.i - v.j) })),
            },
            {
              label: v.text === t ? 'Pola, digeser' : 'Pola yang sama, digeser',
              shift: v.i - v.j,
              cells: Array.from(p, (ch, k) => ({ id: k, text: ch, tone: tone(k === v.j, k < v.j) })),
            },
          ],
        },
        {
          kind: 'array',
          label: 'pi: panjang awalan yang juga menjadi akhiran, untuk tiap awalan pola',
          cells: pi.map((x, k) => ({ id: k, text: x, sub: p[k], tone: k === v.piTone ? 'active' : x === '' ? undefined : 'done' })),
        },
      ],
    }
  }

  // Phase 1: the prefix function.
  const build = (i: number, j: number, more: Partial<View> = {}): View => ({ text: p, label: 'Tahap 1: pola melawan dirinya sendiri', i, j, ...more })
  pi[0] = 0
  yield show('pset', 'pi[0] selalu 0: satu huruf tidak punya awalan yang lebih pendek dari dirinya.', build(1, 0, { piTone: 0 }))
  for (let i = 1, j = 0; i < p.length; i++) {
    while (j > 0 && p[i] !== p[j]) {
      yield show('pfall', `"${p[i]}" ≠ "${p[j]}". Turun ke pi[${j - 1}] = ${pi[j - 1]}, awalan terpanjang berikutnya yang masih mungkin.`, build(i, j, { match: false, piTone: j - 1 }))
      j = Number(pi[j - 1])
    }
    const same = p[i] === p[j]
    const at = build(i, j, { match: same })
    if (same) j++
    pi[i] = j
    yield show(same ? 'pmatch' : 'pset', same ? `"${p[i]}" cocok, jadi pi[${i}] = ${j}.` : `"${p[i]}" ≠ "${p[0]}" dan tidak ada awalan lagi, jadi pi[${i}] = 0.`, { ...at, piTone: i })
  }

  // Phase 2: the search.
  const search = (i: number, j: number, more: Partial<View> = {}): View => ({ text: t, label: 'Tahap 2: cari pola di dalam teks', i, j, ...more })
  yield show('begin', 'Tabel pi selesai. Sekarang geser pola di bawah teks. Penunjuk teks tidak pernah mundur.', search(0, 0))
  for (let i = 0, j = 0; i < t.length; i++) {
    while (j > 0 && (j === p.length || t[i] !== p[j])) {
      const next = Number(pi[j - 1])
      const full = j === p.length
      yield {
        ...show(
          'fall',
          full ? `Kecocokan penuh tadi dilanjutkan dari pi[${j - 1}] = ${next}, supaya kemunculan yang tumpang tindih tetap ditemukan.` : `Teks "${t[i]}" ≠ pola "${p[j]}" setelah ${j} huruf cocok.`,
          search(i, j, { match: full ? undefined : false, piTone: j - 1 }),
        ),
        ask: ask(
          `${j} huruf sudah cocok, lalu ${full ? 'pola habis' : 'gagal'}. Berapa huruf yang masih bisa dianggap cocok?`,
          next,
          [0, j - 1, next + 1, 1].filter((x) => x < j),
          `pi[${j - 1}] = ${next}: ${next ? `${next} huruf terakhir yang cocok sama dengan ${next} huruf pertama pola` : 'tidak ada akhiran yang sama dengan awalan pola, jadi mulai dari nol'}.`,
        ),
      }
      j = next
      yield show('fall', `Pola bergeser: ${j} huruf pertamanya tidak perlu dicek ulang.`, search(i, j))
    }
    const same = t[i] === p[j]
    const at = search(i, j, { match: same })
    if (same) j++
    if (j === p.length) {
      found.push(i - j + 1)
      yield show('found', `Seluruh pola cocok, mulai dari posisi ${i - j + 1}.`, at)
    } else {
      yield show('match', same ? `"${t[i]}" cocok. Sudah ${j} huruf.` : `"${t[i]}" ≠ "${p[0]}". Lanjut ke huruf berikutnya.`, at)
    }
  }
  yield show('end', found.length ? `Selesai. Pola ditemukan di posisi ${found.join(', ')}.` : 'Selesai. Pola tidak ditemukan.', search(t.length, 0))
  return found
}
