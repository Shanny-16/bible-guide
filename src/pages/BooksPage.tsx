import { useEffect, useMemo, useState } from 'react'
import { setPageMeta } from '../lib/seo'
import { useSearchParams } from 'react-router-dom'
import { BOOKS, SECTIONS } from '../data/books'
import { filterBooks } from '../lib/search'
import { useReadBooks } from '../lib/storage'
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

export function BooksPage() {
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState(() => params.get('q') ?? '')
  const [testament, setTestament] = useState<TestamentFilter>(() => testamentFromParam(params.get('t')))
  const { readBooks, isRead } = useReadBooks()

  useEffect(() => {
    setPageMeta('Bible Notes')
  }, [])

  // Keep the search words and the testament switch in the address (replace, not push, so Back leaves the page).
  // Slightly delayed while typing: some browsers limit how often the address may be rewritten.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = new URLSearchParams()
      if (query.trim()) next.set('q', query)
      if (testament !== 'ALL') next.set('t', testament.toLowerCase())
      if (next.toString() !== window.location.search.replace(/^\?/, '')) setParams(next, { replace: true })
    }, 300)
    return () => window.clearTimeout(timer)
  }, [query, testament, setParams])

  const visibleBooks = useMemo(() => {
    const searched = filterBooks(BOOKS, query)
    return testament === 'ALL' ? searched : searched.filter((b) => b.testament === testament)
  }, [query, testament])

  const sectionsWithBooks = useMemo(
    () => SECTIONS.map((section) => ({ section, books: visibleBooks.filter((b) => b.section === section.id) })).filter((g) => g.books.length > 0),
    [visibleBooks],
  )

  return (
    <div className="flex flex-col gap-5">
      <ProgressBar readCount={readBooks.length} total={BOOKS.length} />
      {readBooks.length > 0 && <QuickLinksRow />}

      <div className="flex flex-col gap-3 pb-1 pt-2">
        <p className="hidden text-[15px] text-muted sm:block">A simple guide to help you read God&apos;s Word</p>
        <SearchBar value={query} onChange={setQuery} />
        <TestamentToggle value={testament} onChange={setTestament} />
      </div>

      {readBooks.length === 0 && <QuickLinksRow />}

      {sectionsWithBooks.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-card border border-ink/10 bg-white px-6 py-12 text-center">
          <p className="font-heading text-lg font-semibold text-ink">No books match "{query}"</p>
          <p className="text-sm text-muted">Try a book name, a person like Elijah, or a theme like covenant.</p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="mt-1 inline-flex min-h-[44px] items-center rounded-full bg-gospels-soft px-5 text-sm font-semibold text-gospels-deep"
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
