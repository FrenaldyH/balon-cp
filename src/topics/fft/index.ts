import { parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { convolve } from './steps.ts'

const topic: Topic = {
  hook: 'Kalikan dua polinom sepanjang 500.000 tanpa mencoba semua pasangan.',
  idea: [
    'Mengalikan dua polinom berarti menjumlahkan semua A[i] × B[k − i]. Caranya sama dengan perkalian bersusun di SD, dan ongkosnya n².',
    'Ada cara lain untuk menyimpan polinom: bukan koefisiennya, tetapi nilainya di cukup banyak titik. Dua titik menentukan garis, tiga titik menentukan parabola. Dalam bentuk itu perkalian menjadi mudah: nilai hasil di sebuah titik adalah nilai A kali nilai B.',
    'Yang mahal adalah bolak-balik antara kedua bentuk. FFT memilih titik yang berpasangan, z dan −z. Bagian pangkat genap bernilai sama di keduanya, bagian pangkat ganjil hanya berganti tanda. Jadi satu perhitungan dipakai dua kali, dan itu berlaku lagi di tiap separuhnya.',
    'NTT adalah FFT dengan bilangan bulat modulo prima seperti 998244353. Titiknya pangkat dari akar primitif, sehingga tidak ada pembulatan sama sekali.',
  ],
  cost: { time: 'O(n log n)', space: 'O(n)', why: 'Ada log n tingkat, dan tiap tingkat menyentuh tiap angka satu kali. Satu perkalian butuh tiga transformasi.' },
  when: [
    'Banyak pasangan (i, j) dengan i + j = k, atau i − j = k (balik salah satunya dulu).',
    'Jumlah dari A[i] × B[k − i] untuk semua k sekaligus.',
    'Mencocokkan pola dengan huruf bebas, atau menghitung beda huruf di tiap geseran.',
    'Knapsack yang tiap barangnya boleh dipakai berkali-kali: pangkatkan polinomnya.',
  ],
  pitfalls: [
    { title: 'Ukuran terlalu kecil', body: 'Jika titiknya kurang dari panjang hasil, koefisien belakang melipat dan menumpuk di depan. Panjang hasil = panjang A + panjang B − 1.' },
    { title: 'Hasil lebih besar dari modulus', body: 'NTT hanya memberi sisa bagi. Jika nilai aslinya bisa melebihi 998244353, gunakan dua atau tiga modulus lalu gabungkan dengan CRT.' },
    { title: 'Modulus 10⁹ + 7', body: '10⁹ + 6 hanya habis dibagi 2 satu kali, jadi tidak punya titik yang dibutuhkan. Gunakan tiga modulus NTT, atau FFT dengan double yang angkanya dipecah.' },
    { title: 'Pembulatan FFT', body: 'Dengan double, galat tumbuh bersama n dan besarnya angka. Untuk nilai sampai 10⁶ dan n = 10⁶, gunakan NTT.' },
  ],
  sources: [
    { label: 'cp-algorithms: Fast Fourier transform', url: 'https://cp-algorithms.com/algebra/fft.html' },
    { label: 'USACO Guide: Introduction to Fast Fourier Transform', url: 'https://usaco.guide/adv/fft' },
    { label: 'OI Wiki: Number theoretic transform (Mandarin)', url: 'https://oi-wiki.org/math/poly/ntt/' },
  ],
  code,
  fields: [
    { name: 'a', label: 'Polinom A', hint: '1 sampai 4 koefisien, pangkat terkecil dulu, masing-masing 0 sampai 4.' },
    { name: 'b', label: 'Polinom B', hint: '1 sampai 4 koefisien, masing-masing 0 sampai 4.' },
  ],
  sample: { a: '1 2 3', b: '2 0 1 4' },
  sampleSmall: { a: '1 2 3', b: '2 1' },
  random: () => ({ a: Array.from({ length: rand(2, 4) }, () => rand(0, 4)).join(' '), b: Array.from({ length: rand(2, 4) }, () => rand(1, 4)).join(' ') }),
  play: (raw) => {
    const limits = { min: 0, max: 4 }
    return toPlay(convolve(parseInts(raw.a, { name: 'Polinom A', ...limits }, 1, 4), parseInts(raw.b, { name: 'Polinom B', ...limits }, 1, 4)), (c) => c.join(' '))
  },
  quiz: 'Apa koefisien hasil kalinya? Tulis dari pangkat terkecil.',
}
export default topic
