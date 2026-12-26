/** Topic list beside a topic page. Only the chapter being read is open. */
import { CHAPTER_NAMES, CURRICULUM } from '../curriculum.ts'
import { built } from '../topics.ts'

export function Sidebar({ id }: { id: string }) {
  const here = CURRICULUM.find((e) => e.id === id)?.chapter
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
                    {e.title}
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
