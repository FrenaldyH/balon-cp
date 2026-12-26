import { parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { frog } from './steps.ts'

const topic: Topic = {
  hook: 'Simpan jawaban soal kecil, supaya tidak dihitung dua kali.',
  idea: [
    'Katak melompat satu atau dua batu, dan tiap lompatan seharga selisih tingginya. Mencoba semua rute berarti jumlah kemungkinan yang tumbuh eksponensial, padahal rute-rute itu terus melewati batu yang sama.',
    'Kuncinya: cara termurah menuju batu i pasti datang dari batu i − 1 atau i − 2, dengan cara termurah menuju batu itu. Jadi cukup satu angka per batu, dihitung dari kiri ke kanan.',
    'Semua soal DP punya empat bagian yang sama: keadaan (batu i), arti nilainya (biaya termurah sampai di sana), transisi (dari mana saja bisa datang), dan nilai awal (batu 0 berbiaya 0). Tulis keempatnya dulu, baru kodenya.',
  ],
  cost: { time: 'O(n)', space: 'O(n)', why: 'Patokannya: banyak keadaan × kerja per keadaan. Di sini ada n batu, dan tiap batu hanya membandingkan dua pilihan.' },
  when: [
    'Diminta nilai terbaik atau banyaknya cara, dan pilihan sekarang memengaruhi pilihan berikutnya.',
    'Rekursi yang jelas benar, tetapi memanggil masukan yang sama berulang kali.',
    'Greedy terasa masuk akal, tetapi ada contoh yang membuatnya salah.',
  ],
  pitfalls: [
    { title: 'Keadaan kurang lengkap', body: 'Jika dua situasi dengan keadaan sama bisa berlanjut berbeda, ada informasi yang hilang. Tambahkan ke keadaannya, misalnya "lompatan terakhir berapa".' },
    { title: 'Urutan pengisian', body: 'Saat menghitung dp[i], semua nilai yang dipakainya harus sudah jadi. Jika urutannya sulit ditentukan, tulis sebagai rekursi dengan memo.' },
    { title: 'Memo tanpa penanda', body: 'Menganggap 0 sebagai "belum dihitung" salah jika 0 bisa menjadi jawaban, karena keadaan itu akan dihitung ulang terus. Gunakan −1 atau array penanda.' },
  ],
  sources: [
    { label: 'cp-algorithms: Introduction to DP', url: 'https://cp-algorithms.com/dynamic_programming/intro-to-dp.html' },
    { label: 'USACO Guide: Introduction to DP', url: 'https://usaco.guide/gold/intro-dp' },
    { label: 'AtCoder Educational DP, soal A', url: 'https://atcoder.jp/contests/dp/tasks/dp_a' },
  ],
  code,
  fields: [{ name: 'h', label: 'Tinggi batu', hint: '2 sampai 10 bilangan, masing-masing 0 sampai 99.' }],
  sample: { h: '30 10 60 10 60 50 20 40' },
  sampleSmall: { h: '30 10 60 10 60 50' },
  random: () => ({ h: Array.from({ length: rand(6, 8) }, () => rand(1, 9) * 10).join(' ') }),
  play: (raw) => toPlay(frog(parseInts(raw.h, { name: 'Tinggi batu', min: 0, max: 99 }, 2, 10)), String),
  quiz: 'Berapa biaya termurah dari batu pertama ke batu terakhir?',
}
export default topic
