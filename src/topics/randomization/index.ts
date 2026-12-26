import { parseInt1, parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { majority } from './steps.ts'

const topic: Topic = {
  hook: 'Melempar dadu dengan sengaja, dan menghitung sendiri peluang salahnya.',
  idea: [
    'Untuk mencicipi sup, tidak perlu menghabiskan panci: satu sendok dari tempat acak sudah banyak bercerita. Banyak soal punya sifat yang sama. Jika jawabannya mengisi lebih dari separuh kemungkinan, pilihan acak mengenainya dengan peluang di atas ½.',
    'Satu percobaan memang bisa meleset. Namun, tiap ulangan membagi dua peluang gagal: 10 kali menjadi 1 per seribu, 20 kali 1 per sejuta, 40 kali 1 per sejuta juta. Yang penting tiap percobaan bebas dari yang lain.',
    'Ada dua keluarga. Yang satu jawabannya selalu benar dan hanya waktunya yang bergantung pada keberuntungan, misalnya quicksort dengan pivot acak. Yang lain waktunya pasti, tetapi ada peluang kecil salah, misalnya hashing.',
    'Acak juga melindungi dari lawan. Jika pilihan Anda tidak bisa ditebak, tidak ada orang yang bisa menyiapkan input terburuk untuk program Anda.',
  ],
  cost: { time: 'O(t log n) per pertanyaan', space: 'O(n)', why: 't adalah banyak percobaan. Memeriksa satu tebakan butuh dua binary search di daftar posisi. Peluang salah di bawah 2⁻ᵗ.' },
  when: [
    'Jawabannya memenuhi paling sedikit sebagian tetap dari semua kemungkinan, dan mudah diperiksa.',
    'Membandingkan himpunan, isi rentang, atau hasil kali matriks: ganti dengan angka acak lalu bandingkan jumlahnya.',
    'Urutan input bisa dibuat jahat: acak dulu urutannya, seperti di lingkaran minimum.',
    'Peluang salah total bisa dihitung, dan masih kecil setelah dikali banyak tes dan banyak pertanyaan.',
  ],
  pitfalls: [
    { title: 'Benih yang tetap', body: 'mt19937 tanpa benih selalu menghasilkan deret yang sama, dan di Codeforces orang bisa membuat tes khusus untuk itu. Gunakan waktu dari chrono::steady_clock.' },
    { title: 'rand()', body: 'Di sebagian compiler nilainya hanya sampai 32767, jadi posisi di array besar tidak pernah terpilih. Gunakan mt19937 dan uniform_int_distribution.' },
    { title: 'Lupa mengalikan peluang', body: 'Salah 1 per seribu terdengar kecil, tetapi dengan 10⁵ pertanyaan hampir pasti ada yang salah. Hitung untuk seluruh tes.' },
    { title: 'XOR dan kemunculan genap', body: 'XOR dari angka acak tidak melihat angka yang muncul dua kali. Jika banyaknya penting, gunakan penjumlahan.' },
  ],
  sources: [
    { label: 'USACO Guide: Randomness', url: 'https://usaco.guide/adv/random' },
    { label: 'OI Wiki: Randomised techniques (Mandarin)', url: 'https://oi-wiki.org/misc/rand-technique/' },
    { label: "Codeforces blog: Don't use rand()", url: 'https://codeforces.com/blog/entry/61587' },
  ],
  code,
  fields: [
    { name: 'a', label: 'Angka', hint: '1 sampai 9 angka, masing-masing 1 sampai 9.' },
    { name: 'q', label: 'Rentang', hint: 'Posisi kiri dan kanan, dihitung dari 0, keduanya ikut.' },
    { name: 's', label: 'Benih acak', hint: '1 sampai 999. Benih yang sama selalu memberi pilihan yang sama.' },
  ],
  sample: { a: '4 7 2 7 7 1 7 3 7', q: '1 8', s: '28' },
  sampleSmall: { a: '4 7 2 7 7 1', q: '1 5', s: '9' },
  random: () => {
    const n = rand(7, 9)
    const often = rand(1, 9)
    const l = rand(0, 2)
    return { a: Array.from({ length: n }, () => (rand(0, 9) < 6 ? often : rand(1, 9))).join(' '), q: `${l} ${rand(l + 4, n - 1)}`, s: String(rand(1, 999)) }
  },
  play: (raw) => {
    const a = parseInts(raw.a, { name: 'Angka', min: 1, max: 9 }, 1, 9)
    const [l, r] = parseInts(raw.q, { name: 'Rentang', min: 0, max: a.length - 1 }, 2, 2)
    if (l > r) throw new Error('Rentang: posisi kiri harus ≤ posisi kanan.')
    return toPlay(majority(a, l, r, parseInt1(raw.s, { name: 'Benih acak', min: 1, max: 999 })), String)
  },
  quiz: 'Angka apa yang mengisi lebih dari separuh rentang itu? Tulis 0 jika tidak ada.',
}
export default topic
