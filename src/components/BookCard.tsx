import { Link } from 'react-router-dom'
import type { Book } from '../data/books'
import { sectionColors } from '../lib/sectionColors'
import { CheckIcon } from './icons'
import { NoBreak } from './NoBreak'

interface BookCardProps {
  book: Book
  isRead: boolean
}

export function BookCard({ book, isRead }: BookCardProps) {
  const colors = sectionColors(book.section)

  return (
    <Link
      to={`/book/${book.slug}`}
      className={`group relative flex flex-col gap-2 rounded-card border ${colors.border} bg-white p-4 shadow-[0_1px_2px_rgba(42,40,51,0.06)] transition-transform hover:-translate-y-0.5 hover:shadow-[0_6px_16px_rgba(42,40,51,0.08)] active:scale-[0.985]`}
    >
      {isRead && (
        <span
          className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-minor-soft text-minor-deep"
          title="Marked as read"
        >
          <CheckIcon className="h-3.5 w-3.5" />
        </span>
      )}

      {/* Floats, so a name too long to sit beside the number moves under it and gets the whole card width. */}
      <div className="flow-root">
        {isRead && <span className="float-right h-6 w-6" aria-hidden="true" />}
        <span className={`float-left mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${colors.bg} ${colors.text}`}>
          {book.num}
        </span>
        <h3 className="float-left max-w-full pt-px font-heading text-[1.0625rem] font-semibold leading-tight text-ink [overflow-wrap:anywhere] max-[373px]:text-[0.9375rem]">
          {book.name}
          {isRead && <span className="sr-only"> (marked as read)</span>}
        </h3>
      </div>

      <p className="line-clamp-3 text-sm leading-snug text-muted">
        <NoBreak text={book.snapshot} />
      </p>

      <p className="mt-auto line-clamp-2 pt-1 text-xs leading-snug text-muted">
        <NoBreak text={book.date} />
      </p>
    </Link>
  )
}
