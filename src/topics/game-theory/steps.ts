/** Sprague-Grundy on piles of stones: one number per pile size, then XOR over the piles. */
import { ask } from '../../engine/run.ts'
import type { Cell, Step, Tone } from '../../engine/types.ts'

/** Smallest number from 0 that is not in the list. */
const mex = (list: number[]) => {
  let v = 0
  while (list.includes(v)) v++
  return v
}

/** Returns true when the first player wins. */
export function* stones(piles: number[], moves: number[]): Generator<Step, boolean> {
  const n = Math.max(...piles)
  const g: number[] = []
  const show = (line: string, note: string, size: (x: number) => Tone | undefined, seen: number[] = [], pile: (i: number) => Tone | undefined = () => undefined): Step => ({
    line,
    note,
    panels: [
      { kind: 'array', label: 'Angka Grundy untuk tiap ukuran tumpukan', cells: Array.from({ length: n + 1 }, (_, x) => ({ id: x, text: g[x] ?? '', sub: x, tone: size(x) })) },
      { kind: 'array', label: 'Yang bisa dicapai dengan satu langkah', slots: moves.length, cells: seen.map((v, i): Cell => ({ id: i, text: v, tone: 'candidate' })) },
      { kind: 'array', label: `Tumpukan. Boleh ambil ${moves.join(', ')}. Angka kecil = Grundy`, cells: piles.map((p, i) => ({ id: i, text: p, sub: g[p] === undefined ? '?' : `g=${g[p]}`, tone: pile(i) })) },
    ],
  })

  for (let x = 0; x <= n; x++) {
    const from = moves.filter((m) => m <= x).map((m) => x - m)
    const seen = from.map((y) => g[y])
    const v = mex(seen)
    if (from.length)
      yield {
        ...show('seen', `Dari ${x} batu bisa ke ${from.join(', ')}. Angka Grundy-nya ${seen.join(', ')}.`, (y) => (y === x ? 'active' : from.includes(y) ? 'candidate' : undefined), seen),
        ask: ask(`Berapa angka Grundy untuk ${x} batu?`, v, [Math.max(...seen) + 1, new Set(seen).size, 0, 1, Math.min(...seen)], `Ambil angka terkecil mulai dari 0 yang tidak ada di ${seen.join(', ')}.`),
      }
    g.push(v)
    yield show('mex', from.length ? `Terkecil yang tidak ada di sana: ${v}. ${v ? 'Bukan 0, jadi yang jalan bisa menang.' : 'Nilainya 0, jadi yang jalan kalah: semua langkahnya memberi lawan posisi menang.'}` : `Dari ${x} batu tidak ada langkah. Angkanya 0: yang harus jalan kalah.`, (y) => (y === x ? 'active' : undefined), seen)
  }

  const all = piles.reduce((s, p) => s ^ g[p], 0)
  yield {
    ...show('xor', `Beberapa tumpukan digabung dengan XOR angka Grundy-nya: ${piles.map((p) => g[p]).join(' ⊕ ')}.`, (y) => (piles.includes(y) ? 'candidate' : undefined), [], () => 'candidate'),
    ask: ask('Siapa yang menang kalau keduanya bermain sempurna?', all ? 'Pemain pertama' : 'Pemain kedua', ['Pemain pertama', 'Pemain kedua'], `XOR-nya ${all}. ${all ? 'Bukan 0, jadi pemain pertama bisa membuatnya 0.' : 'Sudah 0, jadi langkah apa pun merusaknya, dan pemain kedua selalu bisa mengembalikannya ke 0.'}`),
  }
  // From a XOR above 0 there is always a move that makes it 0.
  const good = piles.flatMap((p, i) => moves.filter((m) => m <= p && (all ^ g[p] ^ g[p - m]) === 0).map((m) => [i, m]))[0]
  yield show('end', all ? `XOR = ${all}, pemain pertama menang. Salah satu caranya: ambil ${good[1]} dari tumpukan ke-${good[0] + 1}, sehingga XOR-nya menjadi 0.` : 'XOR = 0, pemain kedua menang.', () => undefined, [], (i) => (all && i === good[0] ? 'active' : 'done'))
  return all !== 0
}
