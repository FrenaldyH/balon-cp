/** Finds the built topics. Each one is a separate file that loads only when it is opened. */
import type { Topic } from './engine/types.ts'

const loaders = import.meta.glob<{ default: Topic }>('./topics/*/index.ts')

const idOf = (path: string) => path.split('/')[2]
export const built = new Set(Object.keys(loaders).map(idOf))

const cache = new Map<string, Promise<Topic>>()

/** Loads a topic once and remembers it. A failed load is forgotten, so opening the topic again can succeed. */
export function loadTopic(id: string): Promise<Topic> {
  let found = cache.get(id)
  if (!found) {
    found = loaders[`./topics/${id}/index.ts`]().then((m) => m.default)
    found.catch(() => cache.delete(id))
    cache.set(id, found)
  }
  return found
}
