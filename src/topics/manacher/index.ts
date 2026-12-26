import { parseWord } from '../../engine/input.ts'
import { rand, toPlay, word } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { manacher } from './steps.ts'

const topic: Topic = {
  hook: 'Semua palindrom sekaligus, dengan memanfaatkan cermin.',
  idea: [
    'Tiap palindrom punya pusat. Untuk mencari yang terpanjang, mulai dari tiap pusat dan melebar ke kiri dan ke kanan. Kalau dikerjakan apa adanya, "aaaa…a" membuatnya O(n²).',
    'Palindrom besar yang sudah ditemukan adalah cermin. Apa pun yang ada di kanan pusatnya sama dengan yang ada di kiri, dan yang di kiri sudah dihitung.',
    'Jadi pusat baru di dalam cermin langsung mendapat panjang dari kembarannya, asal tidak melewati tepi cermin. Hanya huruf di luar tepi yang perlu dibandingkan, dan tepi itu tidak pernah mundur.',
  ],
  cost: { time: 'O(n)', space: 'O(n)', why: 'Sama dengan Z function: tiap perbandingan yang berhasil memajukan tepi kanan, dan tiap pusat paling banyak satu kali gagal.' },
  when: [
    'Palindrom terpanjang, atau banyak semua potongan yang palindrom.',
    'Memeriksa apakah s[a..b] palindrom dalam O(1): bandingkan panjangnya dengan len di pusatnya.',
    'Dengan hashing dan binary search hasilnya sama dalam O(n log n), dan sering sudah cukup cepat.',
  ],
  pitfalls: [
    { title: 'Indeks di kata berpemisah', body: 'Pusat i dengan panjang p dimulai di s[(i − p) / 2]. Karena ada pemisah, len langsung menjadi panjang di kata asli, bukan setengahnya.' },
    { title: 'Menghitung banyak palindrom', body: 'Satu pusat memuat beberapa palindrom: panjang p, p − 2, dan seterusnya. Jumlahkan (len + 1) / 2, dibulatkan ke bawah, untuk semua pusat.' },
    { title: 'Tepi cermin', body: 'Tanpa min dengan r − i, panjang dari kembaran bisa melewati tepi, padahal isi di luar tepi belum diketahui.' },
  ],
  sources: [
    { label: 'cp-algorithms: Manacher\'s algorithm', url: 'https://cp-algorithms.com/string/manacher.html' },
    { label: 'USACO Guide: String Searching', url: 'https://usaco.guide/adv/string-search' },
  ],
  code,
  fields: [{ name: 's', label: 'Kata', hint: '1 sampai 8 huruf a sampai z.' }],
  sample: { s: 'abaaba' },
  sampleSmall: { s: 'aaa' },
  random: () => ({ s: word(rand(5, 7)) }),
  play: (raw) => toPlay(manacher(parseWord(raw.s, 'Kata', 8)), String),
  quiz: 'Apa palindrom terpanjang di kata itu? Kalau ada beberapa, tulis yang paling kiri.',
}
export default topic
