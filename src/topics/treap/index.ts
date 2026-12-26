import { parseInts, parseWord } from '../../engine/input.ts'
import { rand, toPlay, word } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { cutAndPaste } from './steps.ts'

/** Different random numbers from 1 to 99. */
const priorities = (n: number) => {
  const out = new Set<number>()
  while (out.size < n) out.add(rand(1, 99))
  return [...out]
}

const topic: Topic = {
  hook: 'Array yang bisa dipotong, disambung, dan dibalik di mana saja, tanpa menggeser isinya.',
  idea: [
    'Memindahkan potongan di tengah array berarti menggeser semua yang di belakangnya. Jika barisannya disimpan sebagai binary tree, yang berubah hanya beberapa garis. Masalahnya satu: tree-nya harus tetap pendek.',
    'Treap menyerahkan urusan itu pada keberuntungan. Tiap elemen mendapat prioritas acak, dan aturannya hanya dua: kiri-kanan mengikuti urutan barisan, atas-bawah mengikuti prioritas. Nama treap memang gabungan tree dan heap.',
    'Dua aturan itu sudah menentukan letak tiap simpul, seperti alamat dengan garis bujur dan lintang. Karena prioritasnya acak, tingginya diperkirakan O(log n), apa pun urutan operasinya.',
    'Semua operasi disusun dari dua saja: split memotong menjadi dua treap, merge menyambung dua treap. Pindah, hapus, sisip, balik, dan jumlah rentang tinggal kombinasinya.',
  ],
  cost: { time: 'O(log n) perkiraan per operasi', space: 'O(n)', why: 'Split dan merge turun satu tingkat tiap langkah, dan tinggi treap dengan prioritas acak diperkirakan O(log n).' },
  when: [
    'Memotong, memindahkan, atau membalik rentang, bercampur dengan pertanyaan tentang rentang.',
    'Menyisipkan atau menghapus di tengah barisan, dan posisi sesudahnya ikut bergeser.',
    'Butuh set yang bisa dibelah dua menurut nilai, atau yang bisa menjawab "elemen ke-k".',
  ],
  pitfalls: [
    { title: 'Lupa push sebelum turun', body: 'Tanda balik yang tertunda membuat kiri dan kanan tertukar. Panggil push di awal split dan merge, sebelum membaca anak.' },
    { title: 'Lupa pull setelah berubah', body: 'Ukuran yang salah membuat potongan berikutnya jatuh di tempat yang salah. Tiap kali anak berubah, hitung ulang.' },
    { title: 'Prioritas tidak acak', body: 'rand() di Windows hanya sampai 32767, jadi banyak yang kembar. Gunakan mt19937.' },
    { title: 'Segment tree sudah cukup', body: 'Jika urutan elemennya tidak pernah berubah, segment tree lebih pendek dan jauh lebih cepat.' },
  ],
  sources: [
    { label: 'cp-algorithms: Treap', url: 'https://cp-algorithms.com/data_structures/treap.html' },
    { label: 'USACO Guide: Treaps', url: 'https://usaco.guide/adv/treaps' },
  ],
  code,
  fields: [
    { name: 's', label: 'Kata', hint: '2 sampai 7 huruf, a sampai z.' },
    { name: 'p', label: 'Prioritas', hint: 'Satu angka untuk tiap huruf, 1 sampai 99, semuanya berbeda.' },
    { name: 'q', label: 'Potongan', hint: 'Huruf ke berapa sampai ke berapa yang dipindah ke belakang, dihitung dari 1.' },
  ],
  sample: { s: 'program', p: '31 74 12 95 48 63 20', q: '2 4' },
  sampleSmall: { s: 'balon', p: '31 74 12 95 48', q: '2 3' },
  random: () => {
    const n = rand(5, 7)
    const l = rand(1, n - 2)
    return { s: word(n, 'abcdefgh'), p: priorities(n).join(' '), q: `${l} ${rand(l, n - 1)}` }
  },
  play: (raw) => {
    const s = parseWord(raw.s, 'Kata', 7, 2)
    const p = parseInts(raw.p, { name: 'Prioritas', min: 1, max: 99 }, s.length, s.length)
    if (new Set(p).size < p.length) throw new Error('Prioritas: ada angka yang kembar. Semuanya harus berbeda.')
    const [l, r] = parseInts(raw.q, { name: 'Potongan', min: 1, max: s.length }, 2, 2)
    if (l > r) throw new Error('Potongan: awal harus ≤ akhir.')
    return toPlay(cutAndPaste(s, p, l, r), String)
  },
  quiz: 'Menjadi apa katanya setelah potongan itu dipindah ke belakang?',
}
export default topic
