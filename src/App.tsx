/** Page frame and routes. The bar holds only what is needed everywhere: home, gym, and search. */
import { Search } from './components/Search.tsx'
import { Gym } from './pages/Gym.tsx'
import { Home } from './pages/Home.tsx'
import { Recognize } from './pages/Recognize.tsx'
import { Sources } from './pages/Sources.tsx'
import { TopicPage } from './pages/TopicPage.tsx'
import { usePageReady, useRoute } from './router.ts'
import { built } from './topics.ts'

function NotFound() {
  usePageReady('Halaman tidak ada | Balon')
  return (
    <div className="page">
      <h1 tabIndex={-1}>Halaman ini tidak ada</h1>
      <p className="lead">
        Mungkin topiknya belum dibuat. <a href="#/">Lihat peta materi</a>.
      </p>
    </div>
  )
}

function Page({ route }: { route: string }) {
  if (route === '') return <Home />
  if (route === 'gym') return <Gym />
  if (route === 'kenali') return <Recognize />
  if (route === 'sumber') return <Sources />
  const id = route.match(/^t\/([\w-]+)$/)?.[1]
  return id && built.has(id) ? <TopicPage id={id} /> : <NotFound />
}

export function App() {
  const route = useRoute()
  return (
    <>
      <header className="topbar">
        <a className="brand" href="#/">
          Balon
        </a>
        <nav aria-label="Utama">
          <a href="#/kenali" aria-current={route === 'kenali' ? 'page' : undefined}>
            Kenali
          </a>
          <a href="#/gym" aria-current={route === 'gym' ? 'page' : undefined}>
            Gym
          </a>
          <Search />
        </nav>
      </header>
      <main>
        <Page route={route} />
      </main>
      <footer>
        <a href="#/sumber">Sumber dan lisensi</a>
      </footer>
    </>
  )
}
