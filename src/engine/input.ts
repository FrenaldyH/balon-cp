/** Input parsing. Every error says what is wrong and what is accepted. */

interface Limits {
  name: string
  min: number
  max: number
}

/** One whole number within limits. */
export function parseInt1(text: string | undefined, { name, min, max }: Limits): number {
  const t = (text ?? '').trim()
  if (!/^-?\d+$/.test(t)) throw new Error(`${name}: "${t || 'kosong'}" bukan bilangan bulat.`)
  const v = Number(t)
  if (v < min || v > max) throw new Error(`${name}: ${v} di luar batas ${min} sampai ${max}.`)
  return v
}

/** Numbers separated by spaces or commas. */
export function parseInts(text: string | undefined, limits: Limits, minCount: number, maxCount: number): number[] {
  const parts = (text ?? '').split(/[\s,]+/).filter(Boolean)
  if (parts.length < minCount || parts.length > maxCount) {
    const range = minCount === maxCount ? `${minCount}` : `${minCount} sampai ${maxCount}`
    throw new Error(`${limits.name}: ada ${parts.length} angka, seharusnya ${range}.`)
  }
  return parts.map((p) => parseInt1(p, limits))
}

/** One row of numbers per line (or per semicolon), each with exactly `width` numbers. */
export function parseRows(text: string | undefined, limits: Limits, width: number, minRows: number, maxRows: number): number[][] {
  const rows = (text ?? '').split(/[\n;]+/).filter((r) => r.trim())
  if (rows.length < minRows || rows.length > maxRows) {
    throw new Error(`${limits.name}: ada ${rows.length} baris, seharusnya ${minRows} sampai ${maxRows}.`)
  }
  return rows.map((r, i) => parseInts(r, { ...limits, name: `${limits.name}, baris ${i + 1}` }, width, width))
}

interface GridRules {
  name: string
  /** Every character that may appear, in the order shown to the user. */
  allowed: string
  /** Marks that must appear exactly once. */
  once?: string
  maxRows: number
  maxCols: number
}

/** Rows of characters, all equally long. Lower case is accepted. */
export function parseGrid(text: string | undefined, { name, allowed, once = '', maxRows, maxCols }: GridRules): string[] {
  const rows = (text ?? '').split('\n').map((r) => r.trim().toUpperCase()).filter(Boolean)
  if (rows.length < 1 || rows.length > maxRows) throw new Error(`${name}: ada ${rows.length} baris, seharusnya 1 sampai ${maxRows}.`)
  const width = rows[0].length
  if (width > maxCols) throw new Error(`${name}: lebar ${width}, paling banyak ${maxCols}.`)
  rows.forEach((r, i) => {
    if (r.length !== width) throw new Error(`${name}: baris ${i + 1} panjangnya ${r.length}, baris pertama ${width}. Semua harus sama.`)
    const bad = [...r].find((c) => !allowed.includes(c))
    if (bad) throw new Error(`${name}: baris ${i + 1} memuat "${bad}". Yang boleh hanya ${[...allowed].join(' ')}.`)
  })
  for (const mark of once) {
    const count = rows.join('').split(mark).length - 1
    if (count !== 1) throw new Error(`${name}: ada ${count} huruf ${mark}, seharusnya tepat satu.`)
  }
  return rows
}

/** One word of the letters a to z. Capitals are accepted. */
export function parseWord(text: string | undefined, name: string, max: number, min = 1): string {
  const word = (text ?? '').trim().toLowerCase()
  if (!/^[a-z]+$/.test(word)) throw new Error(`${name}: "${word || 'kosong'}" seharusnya hanya huruf a sampai z, tanpa spasi.`)
  if (word.length < min || word.length > max) throw new Error(`${name}: "${word}" panjangnya ${word.length}, seharusnya ${min} sampai ${max}.`)
  return word
}

/** Words separated by spaces or new lines. */
export function parseWords(text: string | undefined, name: string, max: number, maxCount: number): string[] {
  const words = (text ?? '').split(/\s+/).filter(Boolean)
  if (words.length < 1 || words.length > maxCount) throw new Error(`${name}: ada ${words.length} kata, seharusnya 1 sampai ${maxCount}.`)
  return words.map((w, i) => parseWord(w, `${name}, kata ke-${i + 1}`, max))
}
