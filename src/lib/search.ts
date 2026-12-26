// Search helpers shared by the home page filter (filterBooks) and the site-wide search
// (src/lib/globalSearch.ts): forgiving spelling, and reading references such as "John 3:16".
import { BOOKS } from '../data/books'
import type { Book } from '../data/books'

/** Other names people type, written the way normalizeForSearch leaves them. */
const ALIASES: Record<string, string> = {
  'song of solomon': 'song of songs',
  'canticles': 'song of songs',
  'revelations': 'revelation',
  'acts of the apostles': 'acts',
  'jesus christ': 'jesus',
}

/** Short forms that are not simply the start of the book's name ("rom" and "gen" need no entry). */
const ABBREVIATIONS: Record<string, string> = {
  gn: 'genesis',
  dt: 'deuteronomy',
  jdg: 'judges',
  mt: 'matthew',
  mk: 'mark',
  lk: 'luke',
  jn: 'john',
  rm: 'romans',
  phil: 'philippians',
  php: 'philippians',
  phlm: 'philemon',
  jas: 'james',
}

const ORDINALS: Record<string, string> = {
  '1': '1', '1st': '1', first: '1', i: '1',
  '2': '2', '2nd': '2', second: '2', ii: '2',
  '3': '3', '3rd': '3', third: '3', iii: '3',
}

const BOOK_NAMES = BOOKS.map((book) => ({ book, name: normalizeForSearch(book.name) }))

/** Lowercase, strip accents (é -> e), straighten apostrophes, trim and collapse runs of spaces. */
export function normalizeForSearch(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u2018\u2019\u02bc]/g, "'")
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

/** "1st john", "first john", "i john", "1john" and "1 jn" -> "1 john", but only when a numbered book follows. */
function numberedBook(query: string): string | undefined {
  const m = query.match(/^(?:(1st|2nd|3rd|first|second|third|i{1,3})\s+|([123])\s*)([a-z].*)$/)
  if (!m) return undefined
  const name = `${ORDINALS[m[1] ?? m[2]]} ${ABBREVIATIONS[m[3]] ?? m[3]}`
  return name !== query && BOOK_NAMES.some((b) => b.name.startsWith(name)) ? name : undefined
}

/** Everything a normalized query should be matched against: the query itself plus any other spelling of it. */
export function needlesFor(query: string): string[] {
  const needles = [query]
  // From four letters on, an alias also counts while it is still being typed ("song of sol").
  const alias = ALIASES[query] ?? (query.length >= 4 ? ALIASES[Object.keys(ALIASES).find((a) => a.startsWith(query)) ?? ''] : undefined)
  const numbered = numberedBook(query)
  if (alias) needles.push(alias)
  if (numbered) needles.push(numbered)
  return needles
}

/** The one book a typed name stands for ("psalm", "1 cor", "jn"), or undefined when it could be several. */
export function bookNamed(rawName: string): Book | undefined {
  const query = normalizeForSearch(rawName)
  if (query.length < 2) return undefined
  const names = [numberedBook(query), ALIASES[query], ABBREVIATIONS[query], query].filter((n) => n !== undefined)
  const exact = BOOK_NAMES.find((b) => names.includes(b.name))
  if (exact) return exact.book
  const starting = BOOK_NAMES.filter((b) => names.some((n) => b.name.startsWith(n)))
  return starting.length === 1 ? starting[0].book : undefined
}

export interface TypedReference {
  book: Book
  /** The passage to read, e.g. "Romans 8" or "John 3:16-18". Missing when it is not one the book has. */
  ref?: string
  /** The chapter asked for, when the book does not have it. */
  missingChapter?: number
}

/** Reads "John 3:16", "romans 8", "Psalm 23", "Genesis 1-3" or a half-typed "john 3:". Null if it is not a reference. */
export function parseTypedReference(rawQuery: string): TypedReference | null {
  const typed = normalizeForSearch(rawQuery).replace(/[\u2013\u2014]/g, '-')
  const m = typed.match(/^(.*[a-z])\.?\s*(\d[\d\s:.,-]*)$/)
  if (!m) return null
  const book = bookNamed(m[1].replace(/\.? (?:chapter|ch)$/, ''))
  if (!book) return null

  const numbers = m[2]
    .replace(/\s*([:.,-])\s*/g, '$1')
    .replace(/[:.,-]+$/, '')
    .trim()
    .replace(/^(\d+)[. ]/, '$1:')
  const spec = numbers.match(/^(\d{1,3})(?:-(\d{1,3})|:(\d{1,3}(?:-\d{1,3})?(?:,\d{1,3}(?:-\d{1,3})?)*))?$/)
  if (!spec) return { book }

  const chapter = Number(spec[1])
  const lastChapter = Number(spec[2] ?? chapter)
  const missingChapter = [chapter, lastChapter].find((c) => c < 1 || c > book.chapters)
  if (missingChapter !== undefined) return { book, missingChapter }
  if (spec[3] && spec[3].split(/[-,]/).some((verse) => Number(verse) < 1)) return { book }
  return { book, ref: `${book.name} ${numbers}` }
}

/** The home page filter: a match anywhere in a book's name, snapshot or authorship, or the book a reference names. */
export function filterBooks(books: Book[], rawQuery: string): Book[] {
  const query = normalizeForSearch(rawQuery)
  if (!query) return books

  const reference = parseTypedReference(query)
  if (reference) return books.filter((book) => book.slug === reference.book.slug)

  const needles = needlesFor(query)
  const found = books.filter((book) => {
    const haystack = normalizeForSearch(`${book.name} ${book.snapshot} ${book.authorship}`)
    return needles.some((needle) => haystack.includes(needle))
  })
  if (found.length > 0) return found
  const named = bookNamed(query)
  return named ? books.filter((book) => book.slug === named.slug) : found
}
