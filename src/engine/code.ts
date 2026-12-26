/** Reads code.cpp. A line may end with `// @name`; steps refer to that name instead of a line number. */
export interface CodeLine {
  text: string
  mark?: string
}

export function parseCode(source: string): CodeLine[] {
  return source
    .trimEnd()
    .split('\n')
    .map((line) => {
      const m = line.match(/^(.*?)\s*\/\/ @(\w+)$/)
      return m ? { text: m[1], mark: m[2] } : { text: line }
    })
}
