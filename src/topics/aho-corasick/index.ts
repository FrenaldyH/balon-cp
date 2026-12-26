import { parseWord, parseWords } from '../../engine/input.ts'
import { rand, toPlay, word } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { ahoCorasick } from './steps.ts'

const topic: Topic = {
  hook: 'Mencari banyak kata sekaligus dalam satu kali baca.',
  idea: [
    'KMP mencari satu pola. Untuk 1.000 pola, menjalankannya 1.000 kali berarti membaca teks 1.000 kali. Aho-Corasick menaruh semua pola di satu trie dan membaca teks sekali saja.',
    'Posisi di trie berarti: "akhiran teks yang sedang cocok dengan awal sebuah pola". Kalau huruf berikutnya tidak punya jalan, jangan mulai dari nol. Buang huruf dari depan sampai sisanya ada di trie. Tujuan itu dihitung sekali untuk tiap simpul, dan disebut link.',
    'Ini persis tabel pi di KMP, hanya saja di atas trie. Link selalu menuju simpul yang lebih dangkal, jadi dihitung dengan BFS. Simpul yang tidak punya cabang meminjam cabang dari link-nya, sehingga saat membaca teks tidak ada lagi perulangan.',
  ],
  cost: { time: 'O(26 · Σ|p| + |t|)', space: 'O(26 · Σ|p|)', why: 'Tiap simpul mengisi 26 cabang sekali. Setelah itu tiap huruf teks adalah satu lompatan.' },
  when: [
    'Banyak pola, satu teks panjang.',
    'Menghitung string sepanjang n yang tidak memuat kata terlarang: DP dengan simpul trie sebagai keadaan.',
    'Menghitung kemunculan tiap pola: catat kunjungan per simpul, lalu alirkan ke atas lewat link.',
  ],
  pitfalls: [
    { title: 'Pola di dalam pola', body: 'Saat tiba di "she", pola "he" juga selesai. Karena itu hits dijumlahkan sepanjang link, bukan hanya dilihat di simpulnya sendiri.' },
    { title: 'Menelusuri link untuk tiap huruf', body: 'Teks "aaaa…a" dengan pola "a", "aa", "aaa", … membuat rantai link sangat panjang. Jumlahkan dulu saat build, atau simpan link ke pola terdekat.' },
    { title: 'Pola kembar', body: 'Dua pola yang sama berakhir di simpul yang sama. Simpan nomor simpul untuk tiap pola, jangan nomor pola untuk tiap simpul.' },
  ],
  sources: [
    { label: 'cp-algorithms: Aho-Corasick algorithm', url: 'https://cp-algorithms.com/string/aho_corasick.html' },
    { label: 'USACO Guide: String Searching', url: 'https://usaco.guide/adv/string-search' },
  ],
  code,
  fields: [
    { name: 'p', label: 'Pola', hint: '1 sampai 4 pola berbeda, masing-masing paling panjang 4 huruf a sampai z.', multiline: true },
    { name: 't', label: 'Teks', hint: '1 sampai 12 huruf.' },
  ],
  sample: { p: 'he\nshe\nhis\nhers', t: 'ushers' },
  sampleSmall: { p: 'he\nshe\nhis', t: 'ushe' },
  random: () => {
    const p = [...new Set(Array.from({ length: rand(3, 4) }, () => word(rand(2, 3))))]
    return { p: p.join('\n'), t: word(rand(6, 8)) }
  },
  play: (raw) => {
    const p = parseWords(raw.p, 'Pola', 4, 4)
    p.forEach((w, i) => {
      if (p.indexOf(w) < i) throw new Error(`Pola, kata ke-${i + 1}: "${w}" sudah ditulis sebelumnya.`)
    })
    return toPlay(ahoCorasick(p, parseWord(raw.t, 'Teks', 12)), String)
  },
  quiz: 'Berapa kali semua pola muncul di teks, dijumlahkan? Yang tumpang tindih ikut dihitung.',
}
export default topic
