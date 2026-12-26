/** Topic list beside a topic page. Only the chapter being read is open. */
import { CHAPTER_NAMES, CURRICULUM } from '../curriculum.ts'
import { useProblems } from '../pages/hooks.ts'
import { useProgress } from '../progress.ts'
import { built } from '../topics.ts'

export function Sidebar({ id }: { id: string }) {
  const here = CURRICULUM.find((e) => e.id === id)?.chapter
  const { ac } = useProgress()
  const problems = useProblems()
  /** "2/9" once the first problem of a topic is solved, otherwise nothing. */
  const progress = (topic: string) => {
    const list = problems?.[topic] ?? []
    const done = list.filter((p) => ac[p.url]).length
    return done > 0 && <small>{`${done}/${list.length}`}</small>
  }
  return (
    <nav className="sidebar" aria-label="Materi">
      {CHAPTER_NAMES.map((chapter) => {
        const list = CURRICULUM.filter((e) => e.chapter === chapter && built.has(e.id))
        if (!list.length) return null
        return (
          // The key changes with the open chapter, so following a link to another chapter opens it.
          <details key={`${chapter}${chapter === here}`} open={chapter === here}>
            <summary>{chapter}</summary>
            <ul>
              {list.map((e) => (
                <li key={e.id}>
                  <a href={`#/t/${e.id}`} aria-current={e.id === id ? 'page' : undefined}>
                    {e.title} {progress(e.id)}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        )
      })}
    </nav>
  )
}
