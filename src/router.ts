/**
 * Hash router
 *
 * GitHub Pages serves static files only, so routes live after the '#'.
 * The scroll position is kept in history.state: a new visit has no state and starts at the top,
 * going back finds the saved position.
 */
import { useEffect, useSyncExternalStore } from 'react'

const read = () => location.hash.replace(/^#\/?/, '')

function subscribe(listener: () => void) {
  addEventListener('hashchange', listener)
  return () => removeEventListener('hashchange', listener)
}

/** Current route, for example '' or 't/bfs'. */
export const useRoute = () => useSyncExternalStore(subscribe, read)

/** Saves the scroll position of the current history entry shortly after scrolling stops. */
export function keepScroll() {
  history.scrollRestoration = 'manual'
  let timer = 0
  addEventListener(
    'scroll',
    () => {
      clearTimeout(timer)
      timer = window.setTimeout(() => history.replaceState({ y: scrollY }, ''), 120)
    },
    { passive: true },
  )
}

/** First page of a visit: the browser already put focus where it should be. */
let firstPage = true

/** Call from a page when its content is ready: sets the title, restores scroll, moves focus to the h1. */
export function usePageReady(title: string, ready = true) {
  useEffect(() => {
    if (!ready) return
    document.title = title
    scrollTo({ top: (history.state as { y?: number } | null)?.y ?? 0, behavior: 'instant' })
    if (!firstPage) document.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
    firstPage = false
  }, [title, ready])
}
