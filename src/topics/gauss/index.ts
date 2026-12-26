import { parseRows } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { P, solve } from './steps.ts'

/** Mixes the rows of a solved system, so there is always exactly one solution. */
function mixed(n: number): number[][] {
  const a = Array.from({ length: n }, (_, i) => Array.from({ length: n + 1 }, (__, j) => (j === n ? rand(0, P - 1) : i === j ? rand(1, P - 1) : 0)))
  for (let k = 0; k < 3 * n; k++) {
    const i = rand(0, n - 1)
    const from = a[(i + rand(1, n - 1)) % n]
    const times = rand(1, P - 1)
    a[i] = a[i].map((x, j) => (x + times * from[j]) % P)
  }
  return a
}

const topic: Topic = {
  hook: 'Menyelesaikan banyak persamaan dengan menghapus variabel satu per satu.',
  idea: [
    'Cara di sekolah: kurangkan satu persamaan dari yang lain supaya satu variabel hilang. Eliminasi Gauss melakukan hal yang sama, dengan urutan yang tetap.',
    'Untuk tiap variabel, pilih satu persamaan yang memuatnya sebagai pivot. Kalikan supaya koefisiennya 1, lalu gunakan untuk menghapus variabel itu dari semua persamaan lain.',
    'Setelah semua variabel mendapat giliran, tiap baris tinggal memuat satu variabel, dan jawabannya terbaca di kolom kanan. Pada visualisasi semuanya modulo 7, jadi membagi berarti mengalikan dengan invers.',
  ],
  cost: { time: 'O(n³)', space: 'O(n²)', why: 'Untuk tiap variabel, sampai n baris diubah, masing-masing n + 1 angka. Batas praktisnya n sekitar 500.' },
  when: [
    'Beberapa besaran yang tidak diketahui, dihubungkan persamaan linear.',
    'Peluang atau harapan di proses yang bisa kembali ke keadaan sebelumnya.',
    'Lampu dan tombol: persamaan modulo 2, dan barisnya bisa memakai bitset.',
    'Determinan, misalnya untuk menghitung spanning tree.',
  ],
  pitfalls: [
    { title: 'Pivot nol', body: 'Cari baris lain yang koefisiennya tidak nol, lalu tukar. Membagi dengan nol merusak semuanya.' },
    { title: 'Bilangan pecahan', body: 'Dengan double, pilih pivot yang nilai mutlaknya terbesar, dan anggap nol jika lebih kecil dari epsilon. Tanpa itu, galat pembulatannya membesar.' },
    { title: 'Jawaban tidak tunggal', body: 'Jika ada variabel tanpa pivot, lihat ruas kanan baris yang semua koefisiennya nol. Jika tidak nol, tidak ada jawaban. Jika nol, jawabannya lebih dari satu.' },
  ],
  sources: [{ label: 'cp-algorithms: Gauss method for solving system of linear equations', url: 'https://cp-algorithms.com/linear_algebra/linear-system-gauss.html' }],
  code,
  fields: [{ name: 'a', label: 'Persamaan', hint: 'Satu per baris: koefisien tiap variabel, lalu ruas kanan. Dua sampai empat persamaan, angka 0 sampai 6.', multiline: true }],
  sample: { a: '2 1 3 4\n4 2 1 2\n1 3 2 5' },
  random: () => ({ a: mixed(3).map((r) => r.join(' ')).join('\n') }),
  play: (raw) => {
    const n = (raw.a ?? '').split(/[\n;]+/).filter((r) => r.trim()).length
    return toPlay(solve(parseRows(raw.a, { name: 'Persamaan', min: 0, max: P - 1 }, n + 1, 2, 4)), (x) => (x.length ? x.join(' ') : '-1'))
  },
  quiz: 'Tulis nilai x1, x2, dan seterusnya, modulo 7. Tulis -1 jika jawabannya tidak tunggal.',
}
export default topic
