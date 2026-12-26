import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, MouseEvent, ReactNode, RefObject } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation } from 'react-router-dom'
import { displayRef } from '../lib/bibleText'
import { findMatchRange, globalSearch } from '../lib/globalSearch'
import type { SearchHit } from '../lib/globalSearch'
import { getCardFocus, getImage } from '../lib/images'
import type { TypedReference } from '../lib/search'
import { sectionColors } from '../lib/sectionColors'
import { useVersion } from '../lib/storage'
import { onLayerEntry, useModalLayer } from '../lib/useModalLayer'
import { thumbSrc } from './Figure'
import { BookOpenIcon, CloseIcon, SearchIcon } from './icons'
import { PassageSheet } from './PassageSheet'

interface SearchPanelProps {
  open: boolean
  onClose: () => void
  /** Returns the y position (px from the top of the viewport) the panel should hang from. */
  getTop: () => number
  /** Where focus goes when the panel closes (the magnifier button). */
  returnFocusRef: RefObject<HTMLElement | null>
}

const MAX_PER_GROUP = 6

const ROW = 'flex min-h-[48px] w-full items-center gap-3 px-4 py-1.5 text-left hover:bg-ink/5 focus-visible:bg-ink/5 active:bg-ink/10'
/** The row Enter opens, shown while the cursor is in the search box. */
const TOP_ROW = 'bg-ink/5 ring-1 ring-inset ring-ink/20'
const HEADING = 'px-4 pb-1 pt-3 font-body text-xs font-bold uppercase tracking-wider text-muted'

const BROWSE_LINKS = [
  { to: '/', label: 'Browse all books' },
  { to: '/people', label: 'Browse all people' },
  { to: '/places', label: 'Browse all places' },
]

/**
 * Title with the matched part of the query lightly highlighted. Every piece has its own element: a browser's
 * translate feature swaps bare text for elements of its own, and React then fails trying to remove it.
 */
function Highlighted({ text, query }: { text: string; query: string }): ReactNode {
  const range = findMatchRange(text, query)
  if (!range) return <span>{text}</span>
  return (
    <>
      <span>{text.slice(0, range[0])}</span>
      <mark className="rounded-sm bg-law-soft px-0.5 text-inherit">{text.slice(range[0], range[1])}</mark>
      <span>{text.slice(range[1])}</span>
    </>
  )
}

function Thumb({ hit }: { hit: SearchHit }) {
  if (hit.kind === 'person' || hit.kind === 'place') {
    const image = getImage(hit.slug)
    const focus = getCardFocus(hit.slug)
    return (
      <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-ink/10 bg-cream">
        {image ? (
          <img
            src={thumbSrc(image.file)}
            alt=""
            loading="lazy"
            decoding="async"
            style={focus ? { objectPosition: focus } : undefined}
            className="h-full w-full object-cover"
          />
        ) : (
          <BookOpenIcon className="h-4 w-4 text-ink/25" />
        )}
      </span>
    )
  }
  const colors = hit.section ? sectionColors(hit.section) : null
  return (
    <span
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
        colors ? `${colors.bg} ${colors.text}` : 'bg-cream text-muted'
      }`}
    >
      {hit.num}
    </span>
  )
}

interface ResultGroupProps {
  label: string
  hits: SearchHit[]
  query: string
  /** True when this group's first row is the one Enter opens. */
  markFirst: boolean
  onPick: (e: MouseEvent, href: string) => void
}

function ResultGroup({ label, hits, query, markFirst, onPick }: ResultGroupProps) {
  const [showAll, setShowAll] = useState(false)
  const listRef = useRef<HTMLUListElement>(null)

  // Typing on goes back to the short list.
  useEffect(() => setShowAll(false), [query])

  // The button has just gone, so the keyboard carries on from the first row it revealed.
  useEffect(() => {
    if (showAll) listRef.current?.children[MAX_PER_GROUP]?.querySelector('a')?.focus()
  }, [showAll])

  if (hits.length === 0) return null
  return (
    <section aria-label={label}>
      <h3 className={HEADING}>{label}</h3>
      <ul ref={listRef}>
        {(showAll ? hits : hits.slice(0, MAX_PER_GROUP)).map((hit, i) => (
          <li key={`${hit.kind}-${hit.slug}`}>
            <Link
              to={hit.href}
              data-result
              replace={onLayerEntry()}
              onClick={(e) => onPick(e, hit.href)}
              className={`${ROW} ${markFirst && i === 0 ? TOP_ROW : ''}`}
            >
              <Thumb hit={hit} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-ink">
                  <Highlighted text={hit.title} query={query} />
                </span>
                <span className="block truncate text-sm text-muted">{hit.hint}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {!showAll && hits.length > MAX_PER_GROUP && (
        <button
          type="button"
          data-result
          onClick={() => setShowAll(true)}
          className="flex min-h-[44px] w-full items-center px-4 text-left text-sm font-semibold text-gospels-deep hover:bg-ink/5 focus-visible:bg-ink/5 active:bg-ink/10"
        >
          {`Show all ${hits.length} ${label.toLowerCase()}`}
        </button>
      )}
    </section>
  )
}

interface ReferenceGroupProps {
  reference: TypedReference
  markFirst: boolean
  onRead: (ref: string) => void
  onPick: (e: MouseEvent, href: string) => void
}

/** For a typed reference: read the passage here, or open the book's page. */
function ReferenceGroup({ reference: { book, ref, missingChapter }, markFirst, onRead, onPick }: ReferenceGroupProps) {
  const colors = sectionColors(book.section)
  const href = `/book/${book.slug}`
  return (
    <section aria-label="Bible passage">
      <h3 className={HEADING}>Bible passage</h3>
      {missingChapter !== undefined && (
        <p className="px-4 pb-2 pt-1 text-[0.9375rem] text-ink">
          {book.chapters === 1
            ? `${book.name} has only 1 chapter. To read a verse, type it like ${book.name} 1:2.`
            : `${book.name} has ${book.chapters} chapters, so there is no chapter ${missingChapter}.`}
        </p>
      )}
      <ul>
        {ref && (
          <li>
            <button type="button" data-result onClick={() => onRead(ref)} className={`${ROW} ${markFirst ? TOP_ROW : ''}`}>
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${colors.bg} ${colors.text}`}>
                <BookOpenIcon className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-ink">{`Read ${displayRef(ref)}`}</span>
                <span className="block truncate text-sm text-muted">The Bible text, right here</span>
              </span>
            </button>
          </li>
        )}
        <li>
          <Link
            to={href}
            data-result
            replace={onLayerEntry()}
            onClick={(e) => onPick(e, href)}
            className={`${ROW} ${markFirst && !ref ? TOP_ROW : ''}`}
          >
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${colors.bg} ${colors.text}`}>
              {book.num}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold text-ink">{`Open ${book.name}`}</span>
              <span className="block truncate text-sm text-muted">Notes about the book</span>
            </span>
          </Link>
        </li>
      </ul>
    </section>
  )
}

/**
 * The site-wide search: a dimmed backdrop plus a panel hanging directly under the pinned nav row.
 * Mounted only while open, so it starts fresh (empty query) every time.
 */
export function SearchPanel({ open, onClose, getTop, returnFocusRef }: SearchPanelProps) {
  const [query, setQuery] = useState('')
  const [top, setTop] = useState(0)
  const [visible, setVisible] = useState(false)
  const [inBox, setInBox] = useState(true)
  const [passage, setPassage] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const { pathname, search } = useLocation()
  const { version } = useVersion()

  const results = useMemo(() => globalSearch(query), [query])
  // The group with the strongest match comes first (a person named "Elijah" beats books that only
  // mention him), keeping Books, People, Places on ties.
  const groups = [
    { label: 'Books', hits: results.books },
    { label: 'People', hits: results.people },
    { label: 'Places', hits: results.places },
  ]
    .filter((g) => g.hits.length > 0)
    .sort((a, b) => (a.hits[0].score ?? 99) - (b.hits[0].score ?? 99))
  const { reference } = results
  const count = reference ? (reference.ref ? 2 : 1) : groups.reduce((total, g) => total + g.hits.length, 0)
  const hasQuery = query.trim().length >= 2

  // Position under the nav row, and keep it there if the window is resized or rotated.
  useLayoutEffect(() => {
    if (!open) return
    const place = () => setTop(getTop())
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // Reset the query each time the panel closes.
  useEffect(() => {
    if (!open) setQuery('')
  }, [open])

  // Scroll lock, Escape (top-most dialog only) and Tab focus trap.
  useModalLayer(open, dialogRef, onClose)

  // Open animation, and returning focus to the magnifier on close.
  useEffect(() => {
    if (!open) return
    const raf = requestAnimationFrame(() => setVisible(true))
    const returnTo = returnFocusRef.current

    return () => {
      cancelAnimationFrame(raf)
      setVisible(false)
      returnTo?.focus({ preventScroll: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // Outside the header, so the pop-up covers the whole page and outlives the panel.
  const sheet = createPortal(<PassageSheet reference={passage} onClose={() => setPassage(null)} version={version} />, document.body)
  if (!open) return <>{sheet}</>

  const rows = () => Array.from(listRef.current?.querySelectorAll<HTMLElement>('[data-result]') ?? [])

  // A result replaces the panel's own history entry, so Back from it returns to the page searched from.
  // A result for the page already showing just closes the panel.
  function onPick(e: MouseEvent, href: string) {
    if (href === pathname + search) e.preventDefault()
    onClose()
  }

  function onRead(ref: string) {
    onClose()
    setPassage(ref)
  }

  function onInputKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' && count > 0) {
      e.preventDefault()
      rows()[0]?.click()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      rows()[0]?.focus()
    }
  }

  function onListKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    const all = rows()
    const at = all.indexOf(document.activeElement as HTMLElement)
    if (at === -1) return
    e.preventDefault()
    if (e.key === 'ArrowDown') all[Math.min(at + 1, all.length - 1)]?.focus()
    else if (at === 0) inputRef.current?.focus()
    else all[at - 1]?.focus()
  }

  return (
    <>
      {sheet}
      <div
        className={`fixed inset-x-0 bottom-0 z-[35] bg-ink/35 transition-opacity duration-200 ${visible ? 'opacity-100' : 'opacity-0'}`}
        style={{ top }}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        style={{ top }}
        className={`fixed inset-x-0 z-40 mx-auto flex w-full flex-col overflow-hidden rounded-b-[20px] border-x border-b border-ink/10 bg-cream shadow-[0_12px_32px_rgba(42,40,51,0.18)] transition-[transform,opacity] duration-200 ease-out sm:max-w-xl ${
          visible ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'
        }`}
      >
        <div className="flex items-center gap-1 px-4 py-2.5">
          <div className="relative min-w-0 flex-1">
            <label htmlFor="global-search" className="sr-only">
              Search books, people and places
            </label>
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
            <input
              id="global-search"
              ref={inputRef}
              autoFocus
              type="text"
              inputMode="search"
              enterKeyHint="go"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onInputKeyDown}
              onFocus={() => setInBox(true)}
              onBlur={() => setInBox(false)}
              placeholder="Search books, people, places…"
              className={`h-12 w-full rounded-full border border-ink/15 bg-white pl-10 ${query ? 'pr-12' : 'pr-3'} text-base text-ink placeholder:text-muted focus-visible:border-major-deep`}
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  inputRef.current?.focus()
                }}
                aria-label="Clear search"
                className="absolute right-0.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-muted transition active:scale-[0.95] hover:bg-ink/5 hover:text-ink"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 shrink-0 items-center rounded-full px-2.5 text-sm font-semibold text-muted hover:bg-ink/5 hover:text-ink"
          >
            Close
          </button>
        </div>

        <div ref={listRef} onKeyDown={onListKeyDown} className="max-h-[60vh] supports-[height:1dvh]:max-h-[60dvh] overflow-y-auto overscroll-contain border-t border-ink/10 pb-2">
          {!hasQuery && (
            <p className="px-4 py-5 text-sm text-muted">Try a name like Ruth, a place like Corinth, a theme like covenant, or a verse like John&nbsp;3:16.</p>
          )}
          {hasQuery && count === 0 && (
            <>
              <div className="px-4 pb-2 pt-5">
                <p className="text-[0.9375rem] text-ink">{`No matches for “${query.trim()}”`}</p>
                <p className="mt-1 text-sm text-muted">Try another spelling, or look through the full lists.</p>
              </div>
              <ul>
                {BROWSE_LINKS.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      data-result
                      replace={onLayerEntry()}
                      onClick={(e) => onPick(e, link.to)}
                      className="flex min-h-[44px] items-center px-4 text-sm font-semibold text-gospels-deep hover:bg-ink/5 focus-visible:bg-ink/5 active:bg-ink/10"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
          {hasQuery && reference && <ReferenceGroup reference={reference} markFirst={inBox} onRead={onRead} onPick={onPick} />}
          {hasQuery &&
            groups.map((g, i) => (
              <ResultGroup key={g.label} label={g.label} hits={g.hits} query={query} markFirst={inBox && i === 0} onPick={onPick} />
            ))}
          <p className="sr-only" role="status" aria-live="polite">
            {hasQuery ? `${count} result${count === 1 ? '' : 's'}` : ''}
          </p>
        </div>
      </div>
    </>
  )
}
