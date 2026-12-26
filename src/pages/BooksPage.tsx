import { useEffect, useMemo, useState } from 'react'
import { setPageMeta } from '../lib/seo'
import { useLocation, useNavigationType, useSearchParams } from 'react-router-dom'
import { BOOKS, SECTIONS } from '../data/books'
import { filterBooks } from '../lib/search'
import { useReadBooks } from '../lib/storage'
import { onLayerEntry } from '../lib/useModalLayer'
import { ProgressBar } from '../components/ProgressBar'
import { SearchBar } from '../components/SearchBar'
import { TestamentToggle } from '../components/TestamentToggle'
import type { TestamentFilter } from '../components/TestamentToggle'
import { SectionGroup } from '../components/SectionGroup'
import { InstallBanner } from '../components/InstallBanner'
import { QuickLinksRow } from '../components/QuickLinksRow'

/** "?t=ot" / "?t=nt" in the address, so Back and shared links keep the same list. */
function testamentFromParam(value: string | null): TestamentFilter {
  return value === 'ot' ? 'OT' : value === 'nt' ? 'NT' : 'ALL'
}

// Marks the address changes this page makes itself, to tell them apart from a tap on "Books" or the site title.
const OWN_ADDRESS_UPDATE = 'books-list'

export function BooksPage() {
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState(() => params.get('q') ?? '')
  const [testament, setTestament] = useState<TestamentFilter>(() => testamentFromParam(params.get('t')))
  const { readBooks, isRead } = useReadBooks()
  const location = useLocation()
  const navigationType = useNavigationType()

  useEffect(() => {
    setPageMeta('Bible Notes')
  }, [])

  // Keep the search words and the testament switch in the address (replace, not push, so Back leaves the page).
  // Slightly delayed while typing: some browsers limit how often the address may be rewritten.
  // `location` is a dependency so that an update put off by an open pop-up is made once that has closed.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      // The history entry on top must still be this page's own: not a pop-up's, nor that of a link just tapped.
      const entry = window.history.state as { key?: string } | null
      if (onLayerEntry() || (entry?.key ?? 'default') !== location.key) return
      const next = new URLSearchParams()
      if (query.trim()) next.set('q', query)
      if (testament !== 'ALL') next.set('t', testament.toLowerCase())
      if (next.toString() !== window.location.search.replace(/^\?/, '')) setParams(next, { replace: true, state: OWN_ADDRESS_UPDATE })
    }, 300)
    return () => window.clearTimeout(timer)
  }, [query, testament, setParams, location])

  // The menu, the site title and Back can all lead here while this page is already open:
  // show what the address says, and start at the top unless it was Back or Forward.
  useEffect(() => {
    if (navigationType === 'REPLACE' && location.state === OWN_ADDRESS_UPDATE) return
    setQuery(params.get('q') ?? '')
    setTestament(testamentFromParam(params.get('t')))
    if (navigationType !== 'POP') window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key])

  const visibleBooks = useMemo(() => {
    const searched = filterBooks(BOOKS, query)
    return testament === 'ALL' ? searched : searched.filter((b) => b.testament === testament)
  }, [query, testament])

  const sectionsWithBooks = useMemo(
    () => SECTIONS.map((section) => ({ section, books: visibleBooks.filter((b) => b.section === section.id) })).filter((g) => g.books.length > 0),
    [visibleBooks],
  )

  // Nothing is showing, but only because the testament switch hides the books that do match.
  const matchesAnywhere = filterBooks(BOOKS, query).length
  const hiddenByTestament = testament !== 'ALL' && visibleBooks.length === 0 && matchesAnywhere > 0
  const shownTestament = testament === 'OT' ? 'Old Testament' : 'New Testament'
  const otherTestament = testament === 'OT' ? 'New Testament' : 'Old Testament'

  return (
    <div className="flex flex-col gap-5">
      <ProgressBar readCount={readBooks.length} total={BOOKS.length} />
      {readBooks.length > 0 && <QuickLinksRow />}

      <div className="flex flex-col gap-3 pb-1 pt-2">
        <p className="hidden text-[0.9375rem] text-muted sm:block">A simple guide to help you read God&apos;s Word</p>
        <SearchBar value={query} onChange={setQuery} />
        <TestamentToggle value={testament} onChange={setTestament} />
      </div>

      {readBooks.length === 0 && <QuickLinksRow />}

      {sectionsWithBooks.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-card border border-ink/10 bg-white px-6 py-12 text-center">
          <p className="font-heading text-lg font-semibold text-ink">
            {hiddenByTestament ? `No ${shownTestament} books match "${query}"` : `No books match "${query}"`}
          </p>
          <p className="text-sm text-muted">
            {hiddenByTestament
              ? `You are looking at the ${shownTestament} only. ${matchesAnywhere === 1 ? 'There is a match' : 'There are matches'} in the ${otherTestament}.`
              : 'Try a book name, a person like Elijah, or a theme like covenant.'}
          </p>
          {hiddenByTestament && (
            <button
              type="button"
              onClick={() => setTestament('ALL')}
              className="mt-1 inline-flex min-h-[44px] items-center rounded-full bg-gospels-soft px-5 text-sm font-semibold text-gospels-deep transition active:scale-[0.97]"
            >
              Search all 66 books
            </button>
          )}
          <button
            type="button"
            onClick={() => setQuery('')}
            className={`inline-flex min-h-[44px] items-center rounded-full px-5 text-sm font-semibold transition active:scale-[0.97] ${
              hiddenByTestament ? 'text-muted hover:text-ink' : 'mt-1 bg-gospels-soft text-gospels-deep'
            }`}
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {sectionsWithBooks.map(({ section, books }) => (
            <SectionGroup key={section.id} section={section} books={books} isRead={isRead} />
          ))}
        </div>
      )}

      <InstallBanner />
    </div>
  )
}
