import { parseInts } from '../../engine/input.ts'
import { parseParents } from '../../engine/graph.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { linkCut, problem, type Op } from './steps.ts'

/** Lines such as "jumlah 5", "potong 3" and "pasang 3 1", checked one after another on the changing forest. */
function parseOps(text: string | undefined, parents: number[]): Op[] {
  const n = parents.length - 1
  const rows = (text ?? '').split(/[\n;]+/).filter((r) => r.trim())
  if (rows.length < 1 || rows.length > 5) throw new Error(`Operasi: ada ${rows.length} baris, seharusnya 1 sampai 5.`)
  const now = [...parents]
  const ops = rows.map((row, i): Op => {
    const where = `Operasi, baris ${i + 1}`
    const [kind, ...rest] = row.trim().toLowerCase().split(/\s+/)
    if (kind !== 'jumlah' && kind !== 'potong' && kind !== 'pasang') throw new Error(`${where}: "${kind.slice(0, 12)}" tidak dikenal. Yang ada: jumlah, potong, pasang.`)
    const count = kind === 'pasang' ? 2 : 1
    const [v, p] = parseInts(rest.join(' '), { name: where, min: 1, max: n }, count, count)
    const op: Op = kind === 'pasang' ? { kind, v, p } : { kind, v }
    const wrong = problem(now, op)
    if (wrong) throw new Error(`${where}: ${wrong}.`)
    if (op.kind === 'potong') now[v] = 0
    if (op.kind === 'pasang') now[v] = op.p
    return op
  })
  if (!ops.some((o) => o.kind === 'jumlah')) throw new Error('Operasi: tambahkan paling sedikit satu "jumlah", supaya ada yang dijawab.')
  return ops
}

const topic: Topic = {
  hook: 'Jumlah di sepanjang jalur, sementara sisi tree-nya terus dipotong dan dipasang.',
  idea: [
    'Heavy-light decomposition memecah tree menjadi rantai supaya jalur bisa dibaca cepat. Sayangnya rantainya dihitung sekali di awal, dan satu sisi yang berubah bisa merusak semuanya.',
    'Link-cut tree membiarkan rantainya mengikuti pemakaian. Tiap simpul memilih paling banyak satu anak, dan pilihan itu berganti sesuai jalur yang terakhir dibuka. Seperti jalan setapak: yang baru dilewati menjadi jelas, yang lain memudar.',
    'Operasi pokoknya access(v): jadikan jalur dari akar ke v satu rantai utuh. Caranya naik dari v, dan di tiap pergantian rantai simpul di atasnya mengganti pilihan. Setelah itu jumlah jalur, potong, dan pasang masing-masing tinggal satu langkah.',
    'Tiap rantai disimpan sebagai splay tree yang urut menurut kedalaman. Pada visualisasi ini satu splay digambar sebagai satu baris. Untuk jalur u ke v yang tidak lewat akar, kodenya memindahkan akar ke u dulu dengan membalik rantai.',
  ],
  cost: { time: 'O(log n) rata-rata per operasi', space: 'O(n)', why: 'Satu access bisa mahal, tetapi banyaknya pergantian sisi pilihan rata-rata O(log n), dan putaran splay yang terjadi di sela-selanya saling mengganti ongkos.' },
  when: [
    'Tree yang sisinya dipasang dan dicabut, dan harus dijawab langsung.',
    'Minimum spanning tree yang terus diperbarui: pasang sisi baru, buang sisi terberat di putarannya.',
    'Jika semua operasi boleh dibaca dulu, offline dynamic connectivity jauh lebih mudah ditulis.',
  ],
  pitfalls: [
    { title: 'isTop yang salah', body: 'Puncak splay tetap punya parent, yaitu simpul di atas rantainya. Bedanya, parent itu tidak mengakuinya sebagai anak. Memeriksa parent == 0 saja akan memutar melewati batas rantai.' },
    { title: 'Tanda balik yang tertunda', body: 'Sebelum splay, turunkan semua tanda balik dari puncak ke simpul itu. Jika tidak, sisi kiri dan kanan yang dibaca saat memutar sudah kedaluwarsa.' },
    { title: 'Informasi subtree', body: 'Rantai hanya tahu isi jalurnya. Untuk jumlah satu subtree, tiap simpul juga harus menyimpan jumlah anak yang tidak dipilih, dan memperbaruinya di dalam access.' },
    { title: 'Bobot pada sisi', body: 'Buat satu simpul tambahan untuk tiap sisi, dan letakkan bobotnya di sana. Rantai yang bisa dibalik tidak cocok dengan "bobot sisi ke induk".' },
  ],
  sources: [
    { label: 'USACO Guide: Link Cut Tree', url: 'https://usaco.guide/adv/link-cut-tree' },
    { label: 'OI Wiki: Link cut tree (Mandarin)', url: 'https://oi-wiki.org/ds/lct/' },
  ],
  code,
  fields: [
    { name: 'p', label: 'Induk simpul 2, 3, 4, …', hint: '2 sampai 7 angka. Akarnya simpul 1, dan induk selalu bernomor lebih kecil.' },
    { name: 'w', label: 'Nilai simpul', hint: 'Satu angka untuk tiap simpul, 0 sampai 99.' },
    { name: 'o', label: 'Operasi', hint: 'Satu per baris, 1 sampai 5 baris: "jumlah v" dari akar ke v, "potong v" dari induknya, atau "pasang v p" di bawah p.', multiline: true },
  ],
  sample: { p: '1 1 2 2 3 4', w: '5 2 7 1 4 3 6', o: 'jumlah 7\njumlah 5\npotong 4\npasang 4 6\njumlah 7' },
  sampleSmall: { p: '1 1 2 2 4', w: '5 2 7 1 4 3', o: 'jumlah 6\njumlah 5\npotong 4\npasang 4 3\njumlah 6' },
  random: () => {
    const n = rand(6, 7)
    const parents = [0, 0, ...Array.from({ length: n - 1 }, (_, i) => rand(Math.max(1, i - 1), i + 1))]
    const p = parents.slice(2).join(' ')
    const v = rand(3, n)
    // Anything outside the part that was cut off can become its new parent.
    const now = [...parents]
    now[v] = 0
    const free = Array.from({ length: n }, (_, i) => i + 1).filter((u) => !problem(now, { kind: 'pasang', v, p: u }))
    return {
      p,
      w: Array.from({ length: n }, () => rand(1, 9)).join(' '),
      o: `jumlah ${rand(n - 1, n)}\njumlah ${rand(3, n)}\npotong ${v}\npasang ${v} ${free[rand(0, free.length - 1)]}\njumlah ${rand(v, n)}`,
    }
  },
  play: (raw) => {
    const list = parseParents(raw.p, 2, 7)
    const w = parseInts(raw.w, { name: 'Nilai simpul', min: 0, max: 99 }, list.length + 1, list.length + 1)
    const parents = [0, 0, ...list]
    return toPlay(linkCut(parents, [0, ...w], parseOps(raw.o, parents)), (a) => a.join(' '))
  },
  quiz: 'Apa jawaban tiap "jumlah"? Tulis berurutan.',
}
export default topic
