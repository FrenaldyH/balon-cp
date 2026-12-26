import { parseWord, parseWords } from '../../engine/input.ts'
import { rand, toPlay, word } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { trie } from './steps.ts'

const topic: Topic = {
  hook: 'Kata yang awalannya sama cukup disimpan sekali.',
  idea: [
    'Mencari kata di kamus: buka huruf pertama, lalu huruf kedua, dan seterusnya. Trie melakukan hal yang sama. Tiap simpul adalah satu awalan, dan tiap cabang menambah satu huruf.',
    'Kata "makan" dan "makin" berbagi jalan "mak", lalu berpisah. Simpan di tiap simpul berapa kata yang lewat, dan pertanyaan "berapa kata yang diawali mak?" terjawab dengan berjalan tiga langkah.',
    'Hurufnya tidak harus a sampai z. Bilangan juga bisa: tulis dalam biner dari bit terbesar, lalu tiap simpul punya dua cabang. Untuk mencari XOR terbesar, di tiap bit pilih cabang yang berlawanan jika ada.',
  ],
  cost: { time: 'O(panjang kata)', space: 'O(jumlah huruf · 26)', why: 'Tiap operasi berjalan satu simpul per huruf, tidak peduli berapa banyak kata yang tersimpan. Namun, tiap simpul menyimpan 26 penunjuk.' },
  when: [
    'Banyak kata, dan pertanyaannya tentang awalan.',
    'DP memecah teks menjadi kata kamus: dari tiap posisi, berjalan di trie sambil membaca teks.',
    'Pasangan dengan XOR terbesar atau terkecil, dengan trie biner.',
  ],
  pitfalls: [
    { title: 'Memori', body: '10⁶ huruf berarti sampai 10⁶ simpul dengan 26 int: sekitar 104 MB. Jika batasnya ketat, gunakan map di tiap simpul atau urutkan kata-katanya.' },
    { title: 'Kata yang selesai di tengah', body: '"mak" bisa menjadi kata sendiri walaupun simpulnya punya anak. Tandai akhir kata, jangan hanya melihat daun.' },
    { title: 'Banyak kasus uji', body: 'Kosongkan simpul yang terpakai saja. Mengosongkan 10⁶ simpul untuk tiap kasus bisa menghabiskan seluruh waktu.' },
  ],
  sources: [
    { label: 'OI Wiki: Trie', url: 'https://oi-wiki.org/string/trie/' },
    { label: 'Competitive Programmer\'s Handbook, bab 26: String algorithms', url: 'https://cses.fi/book/book.pdf' },
    { label: 'USACO Guide: String Searching', url: 'https://usaco.guide/adv/string-search' },
  ],
  code,
  fields: [
    { name: 'words', label: 'Kata', hint: '1 sampai 6 kata, masing-masing paling panjang 5 huruf a sampai z.', multiline: true },
    { name: 'q', label: 'Awalan yang dicari', hint: '1 sampai 5 huruf.' },
  ],
  sample: { words: 'padi\npagi\npaku\nbaku\npa', q: 'pa' },
  sampleSmall: { words: 'padi\npagi\nbaku', q: 'pa' },
  random: () => {
    const words = Array.from({ length: rand(4, 5) }, () => word(rand(2, 4), 'abc'))
    return { words: words.join('\n'), q: words[rand(0, words.length - 1)].slice(0, rand(1, 2)) }
  },
  play: (raw) => toPlay(trie(parseWords(raw.words, 'Kata', 5, 6), parseWord(raw.q, 'Awalan', 5)), String),
  quiz: 'Berapa kata yang diawali huruf-huruf yang dicari?',
}
export default topic
