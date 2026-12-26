import type { Book, Section } from '../data/books'
import { sectionColors } from '../lib/sectionColors'
import { BookCard } from './BookCard'
import { ArrowRightIcon } from './icons'

interface SectionGroupProps {
  section: Section
  books: Book[]
  isRead: (slug: string) => boolean
}

export function SectionGroup({ section, books, isRead }: SectionGroupProps) {
  if (books.length === 0) return null
  const colors = sectionColors(section.id)

  return (
    <section aria-labelledby={`section-${section.id}`} className="flex flex-col gap-3">
      <div className={`rounded-card ${colors.bg} px-4 py-3`}>
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <h2 id={`section-${section.id}`} className={`font-heading text-lg font-semibold ${colors.text}`}>
            {section.name}
          </h2>
          <span className={`text-sm font-medium ${colors.text}`}>
            {`${books.length} ${books.length === 1 ? 'book' : 'books'}`}
          </span>
        </div>
        <p className={`mt-0.5 text-sm ${colors.text}`}>{section.blurb}</p>
        {section.id === 'paul' && (
          // The Paul study is a separate static page, so a plain link.
          <a href="/paul" className={`mt-1 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold underline underline-offset-4 active:opacity-70 ${colors.text}`}>
            Paul study: map, timeline and reading plan
            <ArrowRightIcon className="h-4 w-4" />
          </a>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {books.map((book) => (
          <BookCard key={book.slug} book={book} isRead={isRead(book.slug)} />
        ))}
      </div>
    </section>
  )
}
