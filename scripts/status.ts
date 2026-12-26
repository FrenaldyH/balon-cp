/** Shows which topics are built and which practice levels are still empty: `pnpm status` */
import { existsSync, readFileSync } from 'node:fs'
import { CURRICULUM, LEVELS, levelOf } from '../src/curriculum.ts'
import type { Problem } from '../src/engine/types.ts'

const topicDir = (id: string) => new URL(`../src/topics/${id}/`, import.meta.url)
const built = CURRICULUM.filter((e) => existsSync(new URL('index.ts', topicDir(e.id))))
let empty = 0
for (const e of built) {
  const list: Problem[] = JSON.parse(readFileSync(new URL('problems.json', topicDir(e.id)), 'utf8'))
  const missing = [1, 2, 3, 4, 5, 6].filter((l) => !list.some((p) => p.level === l))
  empty += missing.length
  console.log(`${e.title.padEnd(24)} ${list.length} soal${missing.length ? `, tingkat kosong: ${missing.join(', ')}` : ''}`)
}
console.log(`\n${built.length} dari ${CURRICULUM.length} topik selesai, ${empty} tingkat soal kosong.\nBerikutnya:`)
LEVELS.forEach((name, level) => {
  const todo = CURRICULUM.filter((e) => levelOf(e.id) === level && !built.includes(e))
  console.log(`  ${name} (${todo.length}): ${todo.map((e) => e.id).join(', ')}`)
})
