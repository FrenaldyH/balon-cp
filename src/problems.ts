/** All practice problems, by topic. Import this file lazily: it holds the data of every topic. */
import type { Problem } from './engine/types.ts'

const files = import.meta.glob<Problem[]>('./topics/*/problems.json', { eager: true, import: 'default' })

export const PROBLEMS: Record<string, Problem[]> = Object.fromEntries(
  Object.entries(files).map(([path, list]) => [path.split('/')[2], list]),
)
