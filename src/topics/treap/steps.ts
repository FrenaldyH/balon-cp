/** Treap as a sequence: cut out a piece and move it to the end. x is the place in line, y the priority. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

interface Item {
  id: number
  letter: string
  pri: number
}
type Edge = { from: number; to: number; tone?: Tone }

/** Highest priority of a piece. */
const top = (piece: Item[]) => piece.reduce((p, q) => (q.pri > p.pri ? q : p))

/** The only treap of these items in this order: the highest priority is the root, then both sides again. */
export function edgesOf(piece: Item[]): Edge[] {
  if (piece.length < 2) return []
  const root = top(piece)
  const at = piece.indexOf(root)
  return [piece.slice(0, at), piece.slice(at + 1)].flatMap((side) => (side.length ? [{ from: root.id, to: top(side).id }, ...edgesOf(side)] : []))
}

/** Moves letters l..r (from 1) to the end and returns the new word. */
export function* cutAndPaste(word: string, pris: number[], l: number, r: number): Generator<Step, string> {
  const items = [...word].map((letter, id) => ({ id, letter: letter.toUpperCase(), pri: pris[id] }))
  const text = (piece: Item[]) => piece.map((p) => p.letter).join('')
  const height = new Map([...items].sort((p, q) => q.pri - p.pri).map((p, i) => [p.id, i]))

  /** Draws the pieces from left to right. */
  const show = (line: string, note: string, pieces: Item[][], edges: Edge[], tone: (p: Item) => Tone | undefined = () => undefined): Step => {
    const order = pieces.flat()
    return {
      line,
      note,
      panels: [
        {
          kind: 'graph',
          label: 'Ke kanan: urutan di kata. Ke atas: prioritas acak',
          nodes: order.map((p, i) => ({ id: p.id, x: 50 + 62 * i, y: 45 + 50 * height.get(p.id)!, text: p.letter, sub: String(p.pri), tone: tone(p) })).sort((p, q) => p.id - q.id),
          edges,
        },
        { kind: 'array', label: 'Kata sekarang, dibaca dari kiri ke kanan', cells: order.map((p) => ({ id: p.id, text: p.letter, tone: tone(p) })) },
      ],
    }
  }
  const treesOf = (pieces: Item[][]) => pieces.flatMap(edgesOf)

  /** Cuts pieces[at] after its first k letters. Yields the walk from the root, then the result. */
  function* split(pieces: Item[][], at: number, k: number): Generator<Step, Item[][]> {
    const piece = pieces[at]
    const side = (p: Item) => piece.indexOf(p) < k
    const [first, rest] = [piece.slice(0, k), piece.slice(k)]
    const after = [...pieces.slice(0, at), first, rest, ...pieces.slice(at + 1)]
    if (!first.length || !rest.length) return after
    const seen = new Set<Item>()
    const byId = (id: number) => items[id]
    const edges = treesOf(pieces).map((e) => (piece.includes(byId(e.from)) && side(byId(e.from)) !== side(byId(e.to)) ? { ...e, tone: 'discard' as const } : e))
    let view = piece
    while (view.length) {
      const v = top(view)
      const left = side(v)
      const before = view.indexOf(v)
      const need = view.filter(side).length
      seen.add(v)
      yield {
        ...show(
          left ? 'toleft' : 'toright',
          `Potong setelah ${need} huruf. Di kiri ${v.letter} ada ${before} huruf, jadi ${v.letter} ikut potongan ${left ? 'kiri. Lanjut ke anak kanannya' : 'kanan. Lanjut ke anak kirinya'}.`,
          pieces,
          edges,
          (p) => (p === v ? 'active' : seen.has(p) ? (side(p) ? 'done' : 'candidate') : undefined),
        ),
      }
      view = left ? view.slice(before + 1) : view.slice(0, before)
    }
    yield show('cut', `Garis yang melintasi potongan diganti. Sekarang ${text(first)} dan ${text(rest)} adalah dua treap, dan tidak ada simpul yang berpindah tempat.`, after, treesOf(after), (p) => (first.includes(p) ? 'done' : rest.includes(p) ? 'candidate' : undefined))
    return after
  }

  /** Joins pieces[at] and the one after it. */
  function* merge(pieces: Item[][], at: number): Generator<Step, Item[][]> {
    let [a, b] = [pieces[at], pieces[at + 1]]
    const after = [...pieces.slice(0, at), [...a, ...b], ...pieces.slice(at + 2)]
    if (!a.length || !b.length) return after
    const name = `${text(a)} dan ${text(b)}`
    const edges = treesOf(pieces)
    const placed = new Set<Item>()
    while (a.length && b.length) {
      const [p, q] = [top(a), top(b)]
      const win = p.pri > q.pri ? p : q
      yield {
        ...show('compare', `Gabungkan ${text(a)} dan ${text(b)}: bandingkan akarnya, ${p.letter} (${p.pri}) dan ${q.letter} (${q.pri}).`, pieces, edges, (x) => (x === p || x === q ? 'active' : placed.has(x) ? 'done' : undefined)),
        ask: ask(
          `Akar ${text(a)} adalah ${p.letter} (${p.pri}), akar ${text(b)} adalah ${q.letter} (${q.pri}). Siapa yang di atas?`,
          `${win.letter} (${win.pri})`,
          [`${p.letter} (${p.pri})`, `${q.letter} (${q.pri})`],
          `Prioritas terbesar selalu di atas. ${win === p ? `Potongan kanan masuk ke anak kanan ${p.letter}` : `Potongan kiri masuk ke anak kiri ${q.letter}`}, karena urutan katanya harus tetap.`,
        ),
      }
      placed.add(win)
      if (win === p) a = a.slice(a.indexOf(p) + 1)
      else b = b.slice(0, b.indexOf(q))
    }
    yield show('joined', `${name} sudah menjadi satu treap.`, after, treesOf(after), (p) => (after[at].includes(p) ? 'done' : undefined))
    return after
  }

  yield show('start', `Tiap huruf mendapat prioritas acak, dan bentuk pohonnya langsung tertentu: yang lebih besar di atas. Kita pindahkan ${text(items.slice(l - 1, r))} ke ujung belakang.`, [items], edgesOf(items), (p) => (p.id >= l - 1 && p.id < r ? 'candidate' : undefined))
  let pieces: Item[][] = yield* split([items], 0, r)
  pieces = yield* split(pieces, 0, l - 1)
  const [first, mid, last] = pieces
  pieces = [first, last, mid]
  if (last.length) yield show('end', `Tukar urutan potongannya: ${text(mid)} sekarang paling belakang.`, pieces, treesOf(pieces), (p) => (mid.includes(p) ? 'candidate' : undefined))
  pieces = yield* merge(pieces, 0)
  pieces = yield* merge(pieces, 0)
  const result = text(pieces[0])
  yield show('end', `Selesai: ${result}. Yang disentuh hanya simpul di sepanjang jalur potong dan gabung.`, pieces, treesOf(pieces), (p) => (mid.includes(p) ? 'done' : undefined))
  return result
}
