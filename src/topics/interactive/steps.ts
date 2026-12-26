/** Finds a hidden permutation by asking "is a[i] < a[j]?", with a binary search for every new position. */
import { ask } from '../../engine/run.ts'
import { table } from '../../engine/table.ts'
import type { Step } from '../../engine/types.ts'

/** Only the last few messages are shown. */
const SHOWN = 3

/** `hidden` is a permutation of 1..n. Returns the number of questions used. */
export function* findHidden(hidden: number[]): Generator<Step, number> {
  const n = hidden.length
  const talk: [question: string, reply: string][] = []
  const order: number[] = []

  /** Position `i` is being placed between lo and hi, and was just compared with position `m`. */
  const show = (line: string, note: string, i = 0, [lo, hi] = [0, 0], m = 0): Step => {
    const from = Math.max(0, talk.length - SHOWN)
    const last = Array.from({ length: SHOWN }, (_, k) => talk[from + k] ?? ['', ''])
    const over = line === 'end'
    return {
      line,
      note,
      panels: [
        {
          kind: 'array',
          label: over ? 'Angka rahasia, sekarang terbuka' : 'Angka rahasia, hanya juri yang tahu',
          cells: hidden.map((v, k) => ({ id: k, text: over ? v : '?', sub: k + 1, tone: over ? 'done' : k + 1 === i ? 'active' : k + 1 === m ? 'candidate' : undefined })),
        },
        table('Percakapan dengan juri', '', ['kita bertanya', 'juri menjawab'], last.map((_, k) => from + k + 1), (r, c) => last[r][c], (r) => (m && from + r === talk.length - 1 ? 'active' : undefined)),
        {
          kind: 'array',
          label: 'Posisi, urut dari angka terkecil',
          slots: n,
          cells: order.map((p, k) => ({ id: p, text: p, tone: p === i ? 'active' : p === m ? 'active' : k >= lo && k < hi ? 'candidate' : 'done' })),
        },
      ],
    }
  }

  for (let i = 1; i <= n; i++) {
    let [lo, hi] = [0, order.length]
    const mid = (lo + hi) >> 1
    yield {
      ...show('start', i === 1 ? 'Ada susunan rahasia dari 1 sampai n. Kita hanya boleh bertanya: apakah angka di posisi i lebih kecil dari angka di posisi j?' : `Di mana tempat posisi ${i}? Ada ${order.length + 1} kemungkinan: di depan, di belakang, atau di sela-selanya.`, i, [lo, hi]),
      ask:
        i > 3
          ? ask(
              `Urutan sejauh ini: ${order.join(', ')}. Posisi ${i} sebaiknya dibandingkan dengan posisi mana dulu?`,
              `Posisi ${order[mid]}`,
              [`Posisi ${order[0]}`, `Posisi ${order[order.length - 1]}`],
              `Posisi ${order[mid]} ada di tengah. Apa pun jawabannya, kira-kira separuh kemungkinan hilang.`,
            )
          : undefined,
    }
    while (lo < hi) {
      const m = (lo + hi) >> 1
      const p = order[m]
      const less = hidden[i - 1] < hidden[p - 1]
      talk.push([`? ${i} ${p}`, less ? 'YES' : 'NO'])
      if (less) hi = m
      else lo = m + 1
      const left = hi - lo + 1
      yield show('ask', `Apakah a[${i}] < a[${p}]? ${less ? `YES: posisi ${i} ada di kiri ${p}` : `NO: posisi ${i} ada di kanan ${p}`}. ${left > 1 ? `Tersisa ${left} tempat.` : 'Tempatnya sudah pasti.'}`, i, [lo, hi], p)
    }
    order.splice(lo, 0, i)
    yield show('place', i === 1 ? 'Posisi 1 sendirian, jadi belum perlu bertanya.' : `Sisipkan ${i}. Urutannya sekarang ${order.join(', ')}.`, i)
  }
  yield show('end', `Posisi pertama dalam urutan berisi 1, berikutnya 2, dan seterusnya. Laporkan jawabannya setelah ${talk.length} pertanyaan.`)
  return talk.length
}
