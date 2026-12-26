/** Catalan numbers by reflection: every bad row of brackets is matched with a row that ends at −2. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Ground level in the drawing. One bracket is two units wide and one unit high. A flipped row can go down to −6. */
const GROUND = 10

function choose(n: number, k: number) {
  let r = 1
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i
  return r
}

/** `s` has equally many of both brackets. Returns how many rows of that length are correct. */
export function* catalan(s: string): Generator<Step, number> {
  const n = s.length / 2
  const [all, bad] = [choose(2 * n, n), choose(2 * n, n + 1)]
  const row = [...s]
  let dip = -1
  let read = 0
  const known: (number | '')[] = ['', '', '']
  /** Height after each symbol of the first k. */
  const heights = (k: number) => row.slice(0, k).reduce((h, c) => [...h, h[h.length - 1] + (c === '(' ? 1 : -1)], [0])

  const show = (line: string, note: string, now = -1): Step => {
    const tone = (k: number): Tone | undefined => (k === now ? 'active' : dip >= 0 && k > dip && k < read && line !== 'walk' ? 'done' : k < read ? 'candidate' : undefined)
    const h = heights(read)
    return {
      line,
      note,
      panels: [
        { kind: 'array', label: 'Barisan kurung', cells: row.map((c, k) => ({ id: k, text: c, sub: k + 1, tone: tone(k) })) },
        {
          kind: 'plane',
          label: 'Garis 10 = tanah. Buka naik 1, tutup turun 1',
          top: 15,
          points: h.map((y, k) => ({ id: String(k), x: 2 * k, y: GROUND + y, tone: k === dip + 1 && dip >= 0 ? 'active' : undefined })),
          lines: [
            { id: 'ground', from: [0, GROUND], to: [20, GROUND] },
            ...h.slice(1).map((y, k) => ({ id: String(k), from: [2 * k, GROUND + h[k]] as [number, number], to: [2 * k + 2, GROUND + y] as [number, number], tone: tone(k) })),
          ],
        },
        { kind: 'array', label: 'Banyak susunan', cells: known.map((v, k) => ({ id: k, text: v, sub: ['semua', 'salah', 'sah'][k], tone: v === '' ? undefined : k === 2 ? 'done' : 'candidate' })) },
      ],
    }
  }

  known[0] = all
  yield show('all', `Dari ${2 * n} tempat, pilih ${n} untuk kurung buka: C(${2 * n}, ${n}) = ${all}. Ini cara menghitung yang sama dengan stars and bars: memilih tempat.`)
  for (let height = 0; read < 2 * n && dip < 0; ) {
    height += row[read] === '(' ? 1 : -1
    read++
    if (height < 0) dip = read - 1
    yield {
      ...show('walk', height < 0 ? `Kurung tutup ke-${read} tidak punya pasangan: jalurnya masuk ke bawah tanah. Barisan ini salah.` : `"${row[read - 1]}": ${row[read - 1] === '(' ? 'naik' : 'turun'} ke tinggi ${height}.`, read - 1),
      ask: height < 0 ? ask('Semua kurung setelah titik ini dibalik. Di tinggi berapa jalurnya berakhir?', '−2', ['0', '−1', '2'], 'Dari −1 seharusnya naik 1 untuk kembali ke 0. Setelah dibalik, jalurnya justru turun 1 lagi.') : undefined,
    }
  }
  if (dip < 0) yield show('flip', 'Tidak pernah turun di bawah tanah: barisan ini sah. Yang salah pasti turun, dan bagian setelah turunnya bisa dibalik.')
  while (read < 2 * n) {
    row[read] = row[read] === '(' ? ')' : '('
    read++
    yield show('flip', `Balik kurung ke-${read} menjadi "${row[read - 1]}".`, read - 1)
  }
  known[1] = bad
  yield show('bad', `${dip < 0 ? 'Tiap barisan salah, setelah dibalik,' : 'Jalurnya'} berakhir di −2: ${n - 1} buka dan ${n + 1} tutup. Tiap barisan salah menjadi satu barisan seperti itu, dan sebaliknya. Jadi yang salah ada C(${2 * n}, ${n + 1}) = ${bad}.`)
  known[2] = all - bad
  yield show('end', `Yang sah: ${all} − ${bad} = ${all - bad}. Itu bilangan Catalan ke-${n}.`)
  return all - bad
}
