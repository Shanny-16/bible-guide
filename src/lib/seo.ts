// Per-page title, description and canonical address, so search engines see each page as its own page.
// The canonical always points at biblenotes.live, even when the site is opened on its vercel.app address.

export const SITE_URL = 'https://biblenotes.live'

export const DEFAULT_DESCRIPTION =
  "A simple guide to help you read God's Word: date, authorship, context, characters and key passages for all 66 books, plus the storyline and timeline."

function upsert(selector: string, create: () => HTMLElement): HTMLElement {
  return document.head.querySelector<HTMLElement>(selector) ?? document.head.appendChild(create())
}

/** Sets the tab title, the description search engines show, and the canonical address for the current page. */
export function setPageMeta(title: string, description: string = DEFAULT_DESCRIPTION, index = true): void {
  document.title = title

  const text = description.length > 200 ? `${description.slice(0, 197).trimEnd()}...` : description
  upsert('meta[name="description"]', () => {
    const el = document.createElement('meta')
    el.setAttribute('name', 'description')
    return el
  }).setAttribute('content', text)

  const path = window.location.pathname.replace(/\/+$/, '')
  upsert('link[rel="canonical"]', () => {
    const el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    return el
  }).setAttribute('href', SITE_URL + (path || '/'))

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
