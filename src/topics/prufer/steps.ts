/** Pruefer code: remove the smallest leaf and write down its neighbour, until two nodes are left. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** `parents[i]` is the parent of node i + 2. Returns the n - 2 numbers of the code. */
export function* pruferCode(parents: number[]): Generator<Step, number[]> {
  const n = parents.length + 1
  const ids = Array.from({ length: n }, (_, i) => i + 1)
  const up = (v: number) => (v === 1 ? null : parents[v - 2])
  const gone: number[] = []
  const code: number[] = []
  const near = (v: number) => ids.filter((u) => !gone.includes(u) && (up(u) === v || up(v) === u))
  const leaves = () => ids.filter((v) => !gone.includes(v) && near(v).length === 1)

  const show = (line: string, note: string, tone: (v: number) => Tone | undefined): Step => ({
    line,
    note,
    panels: [
      { kind: 'tree', label: 'Tree. Yang sudah dicabut bergaris putus', nodes: ids.map((v) => ({ id: v, parent: up(v), text: v, tone: gone.includes(v) ? 'discard' : tone(v) })) },
      { kind: 'array', label: `Kode Prüfer, ${n - 2} angka`, slots: n - 2, cells: code.map((v, i) => ({ id: i, text: v, tone: i === code.length - 1 && line === 'write' ? 'active' : 'done' })) },
    ],
  })

  yield show('leaves', `Daun adalah simpul dengan satu tetangga: ${leaves().join(', ')}.`, (v) => (leaves().includes(v) ? 'candidate' : undefined))
  while (code.length < n - 2) {
    const all = leaves()
    const leaf = all[0]
    const v = near(leaf)[0]
    yield {
      ...show('pick', 'Cabut daun dengan nomor terkecil, dan tulis tetangganya.', (u) => (all.includes(u) ? 'candidate' : undefined)),
      ask: ask('Angka berapa yang ditulis berikutnya?', v, [leaf, ...all.slice(1).map((u) => near(u)[0]), ...all.slice(1)], `Daun terkecil adalah ${leaf}, dan satu-satunya tetangganya ${v}. Yang ditulis tetangganya, bukan daunnya.`),
    }
    gone.push(leaf)
    code.push(v)
    const fresh = near(v).length === 1
    yield show('write', `Cabut ${leaf}, tulis ${v}.${fresh ? ` Sekarang ${v} sendiri menjadi daun.` : ''}`, (u) => (u === v ? 'active' : undefined))
  }
  yield show('end', `Tersisa dua simpul, selesai. Dari ${code.join(', ')} saja, seluruh tree bisa dibangun kembali.`, (v) => (gone.includes(v) ? undefined : 'done'))
  return code
}
