import { useEffect, useState } from 'react'
import { setPageMeta } from '../lib/seo'
import { Link, useParams } from 'react-router-dom'
import { BOOKS, bookBySlug, sectionById } from '../data/books'
import { bibleProjectVideos, enduringWordUrl, readBookUrl } from '../data/links'
import { useReadBooks, useVersion } from '../lib/storage'
import { sectionColors } from '../lib/sectionColors'
import { CharactersList } from '../components/CharactersList'
import { ContextCard } from '../components/ContextCard'
import { ExternalLink } from '../components/ExternalLink'
import { InsightCard } from '../components/InsightCard'
import { NoBreak } from '../components/NoBreak'
import { PassageChip } from '../components/PassageChip'
import { PassageSheet } from '../components/PassageSheet'
import { PaulStudyLink } from '../components/PaulStudyLink'
import { paulLinkForBook } from '../data/paulStudy'
import { VersionPicker } from '../components/VersionPicker'
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon } from '../components/icons'
import { NotFoundPage } from './NotFoundPage'

function InfoCard({ label, value, accentClass }: { label: string; value: string; accentClass: string }) {
  return (
    <div className={`rounded-card border-l-4 ${accentClass} bg-white p-4`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 text-[0.9375rem] leading-snug text-ink">
        <NoBreak text={value} />
      </p>
    </div>
  )
}

export function BookPage() {
  const { slug = '' } = useParams()
  const book = bookBySlug(slug.toLowerCase())

  const { isRead, toggleRead } = useReadBooks()
  const { version, setVersion } = useVersion()
  const [openRef, setOpenRef] = useState<string | null>(null)

  useEffect(() => {
    if (book) setPageMeta(`${book.name} · Bible Notes`, `${book.name}: ${book.snapshot} Date, authorship, context, characters and key passages.`)
    else setPageMeta('Not found · Bible Notes', undefined, false)
  }, [book])

  if (!book) {
    return <NotFoundPage />
  }

  const section = sectionById(book.section)
  const colors = sectionColors(book.section)
  const read = isRead(book.slug)
  const prevBook = BOOKS.find((b) => b.num === book.num - 1)
  const nextBook = BOOKS.find((b) => b.num === book.num + 1)
  const videos = bibleProjectVideos(book)
  // Display only: a bare number is a chapter ("ch. 8"), or a verse in a one-chapter book ("v. 15"). "1:16-17" is left as is.
  const passageLabel = (label: string) =>
    label.includes(':') ? label : `${book.chapters === 1 ? 'v.' : book.slug === 'psalms' ? 'Ps.' : 'ch.'} ${label}`

  return (
    <div className="flex flex-col gap-6">
      <Link to="/" className="inline-flex min-h-[44px] w-fit items-center gap-1.5 text-sm font-semibold text-muted transition hover:text-ink active:scale-[0.97]">
        <ArrowLeftIcon className="h-4 w-4" />
        All books
      </Link>

      <div className="flex flex-col gap-2">
        <span className={`inline-flex w-fit items-center rounded-full px-3 py-1 text-sm font-semibold ${colors.bg} ${colors.text}`}>
          {section.short}
        </span>
        <h1 className="font-heading text-3xl font-semibold text-ink sm:text-4xl">{book.name}</h1>
        <p className="text-sm text-muted">
          Book {book.num} of 66 · {book.chapters} {book.chapters === 1 ? 'chapter' : 'chapters'} · {book.testament === 'OT' ? 'Old Testament' : 'New Testament'}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => toggleRead(book.slug)}
          aria-pressed={read}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-sm font-semibold transition active:scale-[0.97] ${
            read ? 'bg-minor-deep text-white' : 'border border-ink/15 bg-white text-ink hover:bg-ink/5'
          }`}
        >
          <CheckIcon className="h-4 w-4" />
          <span>{read ? 'Marked as read' : 'Mark as read'}</span>
        </button>

        <ExternalLink
          href={readBookUrl(book, version)}
          underline={false}
          className="inline-flex min-h-[44px] items-center rounded-full bg-gospels-soft px-4 text-sm font-semibold text-gospels-deep transition active:scale-[0.97]"
        >
          Read on Bible Gateway
        </ExternalLink>

        <VersionPicker value={version} onChange={setVersion} compact />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <InfoCard label="When was it written?" value={book.date} accentClass={colors.borderSolid} />
        <InfoCard label="Who wrote it?" value={book.authorship} accentClass={colors.borderSolid} />
        <InfoCard label="What is it about?" value={book.snapshot} accentClass={colors.borderSolid} />
      </div>

      <ContextCard slug={book.slug} section={book.section} />

      <InsightCard slug={book.slug} section={book.section} />

      <div className="flex flex-col gap-2">
        <h2 className="font-heading text-lg font-semibold text-ink">Key passages</h2>
        <div className="flex flex-wrap gap-2">
          {book.keyPassages.map((p) => (
            <PassageChip key={p.ref} label={passageLabel(p.label)} reference={p.ref} onOpen={setOpenRef} />
          ))}
        </div>
        <p className="text-xs text-muted">Tap a passage to read it here. Long passages may take a moment.</p>
      </div>

      <CharactersList slug={book.slug} section={book.section} onOpen={setOpenRef} />

      <PaulStudyLink link={paulLinkForBook(book.slug, book.name)} />

      <div className="flex flex-col gap-2">
        <h2 className="font-heading text-lg font-semibold text-ink">Go deeper</h2>
        <ul className="flex flex-col gap-2">
          {videos.map((v) => (
            <li key={v.url} className="rounded-card border border-ink/10 bg-white px-4 py-3">
              <ExternalLink href={v.url}>Watch: {v.label} overview (BibleProject)</ExternalLink>
            </li>
          ))}
          <li className="rounded-card border border-ink/10 bg-white px-4 py-3">
            <ExternalLink href={enduringWordUrl(book, 1)}>Chapter-by-chapter commentary (Enduring Word)</ExternalLink>
          </li>
        </ul>
      </div>

      <div className="mt-2 flex items-stretch justify-between gap-3 border-t border-ink/10 pt-4">
        {prevBook ? (
          <Link
            to={`/book/${prevBook.slug}`}
            className="flex min-h-[44px] min-w-0 flex-1 flex-col items-start justify-center gap-0.5 rounded-card border border-ink/10 bg-white px-4 py-2 [overflow-wrap:anywhere] transition hover:bg-ink/5 active:scale-[0.985]"
          >
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted">
              <ArrowLeftIcon className="h-3.5 w-3.5" /> Previous
            </span>
            <span className="font-heading text-[0.9375rem] font-semibold text-ink">{prevBook.name}</span>
          </Link>
        ) : (
          <span className="flex-1 border border-transparent px-4" aria-hidden="true" />
        )}

        {nextBook ? (
          <Link
            to={`/book/${nextBook.slug}`}
            className="flex min-h-[44px] min-w-0 flex-1 flex-col items-end justify-center gap-0.5 rounded-card border border-ink/10 bg-white px-4 py-2 [overflow-wrap:anywhere] text-right transition hover:bg-ink/5 active:scale-[0.985]"
          >
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted">
              Next <ArrowRightIcon className="h-3.5 w-3.5" />
            </span>
            <span className="font-heading text-[0.9375rem] font-semibold text-ink">{nextBook.name}</span>
          </Link>
        ) : (
          <span className="flex-1 border border-transparent px-4" aria-hidden="true" />
        )}
      </div>

      <PassageSheet reference={openRef} onClose={() => setOpenRef(null)} version={version} />
    </div>
  )
}
