import { Link } from 'react-router-dom'
import { bookBySlug } from '../data/books'
import { sectionColors } from '../lib/sectionColors'

interface BookChipProps {
  slug: string
}

/** A small tinted chip linking to a book's detail page, used on the storyline page. */
export function BookChip({ slug }: BookChipProps) {
  const book = bookBySlug(slug)
  if (!book) return null
  const colors = sectionColors(book.section)

  return (
    <Link
      to={`/book/${book.slug}`}
      className={`relative inline-flex min-h-[36px] items-center rounded-full px-3 py-1 text-sm font-semibold ${colors.bg} ${colors.text} transition-transform before:absolute before:inset-x-0 before:-inset-y-1 before:content-[''] hover:-translate-y-0.5 active:scale-[0.97]`}
    >
      {book.name}
    </Link>
  )
}
