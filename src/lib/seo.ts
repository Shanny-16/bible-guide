// Per-page title, description and canonical address, so search engines see each page as its own page.
// The canonical always points at biblenotes.live, even when the site is opened on its vercel.app address.

export const SITE_URL = 'https://biblenotes.live'

export const DEFAULT_DESCRIPTION =
  "A simple guide to help you read God's Word: date, authorship, context, characters and key passages for all 66 books, plus the storyline and timeline."

function upsert(selector: string, create: () => HTMLElement): HTMLElement {
  return document.head.querySelector<HTMLElement>(selector) ?? document.head.appendChild(create())
}

/** Shortens a long description to whole sentences, or failing that to whole words. */
function shorten(text: string): string {
  if (text.length <= 200) return text
  // A sentence ends at . ! or ? followed by a capital, so "c. 2000" does not count.
  const sentences = text.match(/^[\s\S]{0,199}[.!?]["'”’]?(?=\s+["'“‘]?[A-Z])/)
  if (sentences) return sentences[0]
  return `${text.slice(0, 198).replace(/[,;:]?\s+\S*$/, '')}...`
}

/** Sets the tab title, the description search engines show, and the canonical address for the current page. */
export function setPageMeta(title: string, description: string = DEFAULT_DESCRIPTION, index = true): void {
  document.title = title

  const text = shorten(description)
  upsert('meta[name="description"]', () => {
    const el = document.createElement('meta')
    el.setAttribute('name', 'description')
    return el
  }).setAttribute('content', text)

  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase()
  const url = SITE_URL + (path || '/')
  upsert('link[rel="canonical"]', () => {
    const el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    return el
  }).setAttribute('href', url)
  upsert('meta[property="og:url"]', () => {
    const el = document.createElement('meta')
    el.setAttribute('property', 'og:url')
    return el
  }).setAttribute('content', url)

  // Pages that do not exist ask search engines not to list them.
  const robots = document.head.querySelector('meta[name="robots"]')
  if (index) robots?.remove()
  else
    upsert('meta[name="robots"]', () => {
      const el = document.createElement('meta')
      el.setAttribute('name', 'robots')
      return el
    }).setAttribute('content', 'noindex')
}
