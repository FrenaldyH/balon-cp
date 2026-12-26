/** Page frame and routes. */
import { Balloon } from './components/Balloon.tsx'
import { Search } from './components/Search.tsx'
import { Gym } from './pages/Gym.tsx'
import { Home } from './pages/Home.tsx'
import { Recognize } from './pages/Recognize.tsx'
import { Sources } from './pages/Sources.tsx'
import { TopicPage } from './pages/TopicPage.tsx'
import { usePageReady, useRoute } from './router.ts'
import { built } from './topics.ts'

const NAV = [
  { to: '', name: 'Materi' },
  { to: 'gym', name: 'Soal' },
  { to: 'kenali', name: 'Kenali' },
]

function NotFound() {
  usePageReady('Halaman tidak ada | Balon')
  return (
    <div className="page">
      <h1 tabIndex={-1}>Halaman ini tidak ada</h1>
      <p>
        Mungkin topiknya belum dibuat. <a href="#/">Lihat daftar materi</a>.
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
          <Balloon /> Balon
        </a>
        <nav aria-label="Utama">
          {NAV.map(({ to, name }) => (
            <a key={to} href={`#/${to}`} aria-current={route === to ? 'page' : undefined}>
              {name}
            </a>
          ))}
        </nav>
        <Search />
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
