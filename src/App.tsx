import { BrowserRouter, Outlet, Route, Routes, useParams } from 'react-router-dom'
import { Header } from './components/Header'
import { ErrorBoundary } from './components/ErrorBoundary'
import { Footer } from './components/Footer'
import { BackToTop } from './components/BackToTop'
import { ScrollToTop } from './components/ScrollToTop'
import { BooksPage } from './pages/BooksPage'
import { BookPage } from './pages/BookPage'
import { PeoplePage } from './pages/PeoplePage'
import { PersonPage } from './pages/PersonPage'
import { PlacesPage } from './pages/PlacesPage'
import { PlacePage } from './pages/PlacePage'
import { StorylinePage } from './pages/StorylinePage'
import { AboutPage } from './pages/AboutPage'
import { NotFoundPage } from './pages/NotFoundPage'

// Keyed by slug so that moving between detail pages (e.g. via a related-person link) starts fresh:
// an open passage sheet never survives a route change.
function BookRoute() {
  const { slug } = useParams()
  return <BookPage key={slug} />
}
function PersonRoute() {
  const { slug } = useParams()
  return <PersonPage key={slug} />
}
function PlaceRoute() {
  const { slug } = useParams()
  return <PlacePage key={slug} />
}

function Layout() {
  return (
    <div className="flex min-h-svh flex-col">
      <ScrollToTop />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink focus:shadow-md"
      >
        Skip to main content
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="mx-auto outline-none w-full max-w-4xl flex-1 px-4 py-6 sm:px-6">
        <Outlet />
      </main>
      <Footer />
      <BackToTop />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<BooksPage />} />
            <Route path="book/:slug" element={<BookRoute />} />
            <Route path="people" element={<PeoplePage />} />
            <Route path="people/:slug" element={<PersonRoute />} />
            <Route path="places" element={<PlacesPage />} />
            <Route path="places/:slug" element={<PlaceRoute />} />
            <Route path="storyline" element={<StorylinePage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </ErrorBoundary>
    </BrowserRouter>
  )
}
