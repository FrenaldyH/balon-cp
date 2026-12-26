/** A robot that follows commands on a grid: the smallest honest example of simulation. */
import { ask } from '../../engine/run.ts'
import type { Step } from '../../engine/types.ts'

const DR = [-1, 0, 1, 0]
const DC = [0, 1, 0, -1]
const ARROW = ['↑', '→', '↓', '←']
const FACING = ['atas', 'kanan', 'bawah', 'kiri']

/** S is the start, facing right. Returns the final row and column. */
export function* walk(g: string[], commands: string): Generator<Step, [number, number]> {
  const cols = g[0].length
  const flat = g.join('')
  const start = flat.indexOf('S')
  let [r, c, dir] = [Math.floor(start / cols), start % cols, 1]
  const seen = new Set([start])

  /** `k` is the running command; everything before it is finished. */
  const show = (line: string, note: string, k: number, finished = false): Step => ({
    line,
    note,
    panels: [
      {
        kind: 'grid',
        label: 'Papan: panah = arah hadap robot',
        cols,
        cells: [...flat].map((ch, i) => ({
          id: i,
          wall: ch === '#',
          text: i === r * cols + c ? ARROW[dir] : '',
          tone: i === r * cols + c ? 'active' : seen.has(i) ? 'done' : undefined,
        })),
      },
      {
        kind: 'array',
        label: 'Perintah: F maju, L putar kiri, R putar kanan',
        cells: [...commands].map((ch, i) => ({ id: i, text: ch, tone: i === k && !finished ? 'active' : i <= k ? 'done' : undefined })),
      },
    ],
  })

  yield show('loop', 'Keadaan awal: robot di S, menghadap kanan. Yang perlu diingat hanya baris, kolom, dan arah.', -1)
  for (const [k, ch] of [...commands].entries()) {
    if (ch !== 'F') {
      dir = (dir + (ch === 'R' ? 1 : 3)) % 4
      yield show(ch === 'R' ? 'right' : 'left', `${ch}: putar ke ${ch === 'R' ? 'kanan' : 'kiri'}, sekarang menghadap ${FACING[dir]}. Posisinya tetap.`, k)
      continue
    }
    const [nr, nc] = [r + DR[dir], c + DC[dir]]
    const outside = nr < 0 || nc < 0 || nr >= g.length || nc >= cols
    const blocked = outside || g[nr][nc] === '#'
    const go = (a: number, b: number) => `Pindah ke (${a}, ${b})`
    const stay = 'Tetap di tempat'
    yield {
      ...show('look', `F: lihat dulu sel di depan, (${nr}, ${nc}).`, k),
      ask: ask(
        `Robot di (${r}, ${c}) menghadap ${FACING[dir]}. Apa hasil F?`,
        blocked ? stay : go(nr, nc),
        // The usual mistakes: ignoring the wall, and mixing up rows and columns.
        [stay, go(nr, nc), go(r + DC[dir], c + DR[dir])],
        blocked ? `Sel di depannya ${outside ? 'di luar papan' : 'tembok'}, jadi perintahnya tidak mengubah apa-apa.` : `Menghadap ${FACING[dir]} berarti ${DR[dir] ? 'baris' : 'kolom'} yang berubah.`,
      ),
    }
    if (blocked) {
      yield show('blocked', `Di depan ${outside ? 'batas papan' : 'tembok'}. Robot diam, lalu lanjut ke perintah berikutnya.`, k)
    } else {
      ;[r, c] = [nr, nc]
      seen.add(r * cols + c)
      yield show('move', `Kosong, jadi robot pindah ke (${r}, ${c}).`, k)
    }
  }
  yield show('end', `Perintah habis. Robot berhenti di baris ${r}, kolom ${c}.`, commands.length, true)
  return [r, c]
}
