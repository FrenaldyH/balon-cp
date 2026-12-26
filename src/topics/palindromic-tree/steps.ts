/** Palindromic tree (eertree): every letter adds at most one new palindrome. */
import { ask } from '../../engine/run.ts'
import type { Step } from '../../engine/types.ts'

interface Node {
  parent: number | null
  text: string
  link: number
  letter: string
}

const isPalindrome = (w: string) => w === [...w].reverse().join('')

/** Returns the different palindromes of s in the order in which they were found. */
export function* palindromicTree(s: string): Generator<Step, string[]> {
  const nodes: Node[] = [
    { parent: null, text: '', link: 0, letter: '−1' },
    { parent: null, text: '', link: 0, letter: '0' },
  ]
  const find = (w: string) => nodes.findIndex((v, id) => id > 1 && v.text === w)
  /** Longest palindrome at the end of w. With `proper`, w itself does not count. */
  const tail = (w: string, proper = false) => Array.from({ length: w.length }, (_, k) => w.slice(k)).find((x, k) => isPalindrome(x) && !(proper && k === 0)) ?? ''
  // The final tree decides the width of the drawing.
  const all = [...new Set(Array.from(s, (_, i) => tail(s.slice(0, i + 1))))]
  const slots = Math.max(all.filter((w) => !all.some((x) => x.length === w.length + 2 && x.slice(1, -1) === w)).length + Number(all.every((w) => w.length % 2)), 2)

  /** `read` letters are in. `from` is the first letter of the palindrome that is being shown. */
  const show = (line: string, note: string, read: number, from = read, now = -1, link = -1): Step => ({
    line,
    note,
    panels: [
      { kind: 'array', label: 'Kata', cells: Array.from(s, (c, k) => ({ id: k, text: c, sub: k, tone: line === 'end' ? 'done' : k === read - 1 ? 'active' : k >= from && k < read ? 'candidate' : undefined })) },
      {
        kind: 'tree',
        label: 'Turun = tambah huruf di kedua ujung. Garis putus = link',
        slots,
        nodes: nodes.map((v, id) => ({ id, parent: v.parent, text: v.letter, sub: id === 0 ? 'ganjil' : id === 1 ? 'genap' : v.text, tone: id === now ? 'active' : id === link ? 'candidate' : id > 1 ? 'done' : undefined })),
        jumps: now > 1 && link >= 0 ? [{ from: now, to: link, text: '' }] : [],
      },
    ],
  })

  yield show('start', 'Dua akar: 0 untuk palindrom genap, dan −1 supaya satu huruf bisa dianggap "huruf itu di kedua ujung dari ketiadaan".', 0)
  let last = ''
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    const now = tail(s.slice(0, i + 1))
    const start = i + 1 - now.length
    const inner = now.slice(1, -1)
    yield {
      ...show('fit', `Baca "${c}". Sebelumnya, palindrom terpanjang di ujung ${last ? `adalah "${last}"` : 'belum ada'}. Pendekkan lewat link sampai ada "${c}" juga di sebelah kirinya.`, i + 1, i - last.length),
      ask: ask(
        `Palindrom terpanjang yang berakhir di posisi ${i}?`,
        now,
        [c + last + c, c, c + c, ...Array.from({ length: i + 1 }, (_, k) => s.slice(k, i + 1))],
        now.length > 2 ? `"${inner}" adalah palindrom di ujung sebelumnya, dan "${c}" ada di kedua sisinya.` : now.length === 2 ? `Huruf sebelumnya juga "${c}".` : `Tidak ada palindrom di ujung sebelumnya yang diapit dua "${c}", jadi tinggal huruf itu sendiri.`,
      ),
    }
    const known = find(now)
    if (known < 0) {
      const link = tail(now, true)
      const to = link ? find(link) : 1
      nodes.push({ parent: now.length === 1 ? 0 : now.length === 2 ? 1 : find(inner), text: now, link: to, letter: c })
      yield show('new', `"${now}" belum ada, jadi buat simpul baru. Link-nya ke palindrom terpanjang berikutnya di ujung: ${link ? `"${link}"` : 'kosong'}.`, i + 1, start, nodes.length - 1, to)
    } else {
      yield show('old', `"${now}" sudah punya simpul. Tidak ada yang perlu ditambah.`, i + 1, start, known)
    }
    last = now
  }
  const count = nodes.length - 2
  yield show('end', `Ada ${count} palindrom berbeda, satu simpul masing-masing. Tidak mungkin lebih dari ${s.length}, karena tiap huruf paling banyak menambah satu.`, s.length)
  return nodes.slice(2).map((v) => v.text)
}
