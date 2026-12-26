/** Topic search. Opens with "/" and uses the browser's own dialog, which traps focus and closes on Esc. */
import { useEffect, useRef, useState, type SyntheticEvent } from 'react'
import { CURRICULUM, LEVEL_RANKS, LEVELS, levelOf } from '../curriculum.ts'
import { built } from '../topics.ts'

export function Search() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')

  const open = () => {
    setQuery('')
    dialog.current?.showModal()
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || (e.target as HTMLElement).closest('input, textarea, select, dialog')) return
      e.preventDefault()
      open()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  // Every word must appear somewhere in the names.
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const shown = CURRICULUM.filter((e) => {
    const text = `${e.title} ${e.alias} ${e.chapter}`.toLowerCase()
    return built.has(e.id) && words.every((w) => text.includes(w))
  }).slice(0, 12)

  const goFirst = (e: SyntheticEvent) => {
    e.preventDefault()
    const first = shown[0]
    if (!first) return
    dialog.current?.close()
    location.hash = `#/t/${first.id}`
  }

  return (
    <>
      <button type="button" className="search-open" onClick={open}>
        <span>Cari topik</span> <kbd>/</kbd>
      </button>
      <dialog ref={dialog} aria-label="Cari topik" onClick={(e) => e.target === dialog.current && dialog.current.close()}>
        <form onSubmit={goFirst}>
          <input type="text" enterKeyHint="go" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Contoh: lintasan terpendek" aria-label="Nama topik" autoFocus />
          <button type="button" onClick={() => dialog.current?.close()}>
            Tutup
          </button>
        </form>
        <ul>
          {shown.map((e) => (
            <li key={e.id}>
              <a href={`#/t/${e.id}`} onClick={() => dialog.current?.close()}>
                {e.title} <span data-rank={LEVEL_RANKS[levelOf(e.id)]}>{LEVELS[levelOf(e.id)]}</span>
              </a>
            </li>
          ))}
        </ul>
        <p role="status">{shown.length ? '' : `Tidak ada hasil untuk "${query.trim()}". Coba gunakan istilah bahasa Inggris.`}</p>
      </dialog>
    </>
  )
}
