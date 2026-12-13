// Links from the rest of the site into the Paul study (the static page at /paul, see public/paul/).
// /paul#city-<id> opens that city on the journeys map; /paul#letter-<book slug> opens that letter's card.
// The city ids are the ones public/paul/paul.js uses.

import { RELATIONS } from './relations'

export interface PaulLink {
  href: string
  title: string
  text: string
}

const PAUL_LETTERS = new Set([
  'romans', '1-corinthians', '2-corinthians', 'galatians', 'ephesians', 'philippians', 'colossians',
  '1-thessalonians', '2-thessalonians', '1-timothy', '2-timothy', 'titus', 'philemon',
])

/** Site place slug -> city id on the Paul study map. */
const PAUL_CITIES: Record<string, string> = {
  jerusalem: 'jer', damascus: 'dam', antioch: 'ant', philippi: 'phi', athens: 'ath', corinth: 'cor', ephesus: 'eph', rome: 'rom',
}

const STUDY: PaulLink = {
  href: '/paul',
  title: "Paul's journeys, letters and world",
  text: 'A map of his travels, a timeline and a reading plan.',
}

const tiedToPaul = (slug: string, summary: string) =>
  Boolean(RELATIONS[slug]?.people?.includes('paul')) || /\bPaul\b/.test(summary)

export function paulLinkForBook(slug: string, name: string): PaulLink | null {
  if (slug === 'acts') {
    return { href: '/paul#map', title: "Follow Paul's journeys on the map", text: 'The travels in Acts, step by step, with a timeline and a reading plan.' }
  }
  if (PAUL_LETTERS.has(slug)) {
    return { href: `/paul#letter-${slug}`, title: `See where ${name} fits in Paul's life`, text: 'When and where he wrote it, alongside his journeys and other letters.' }
  }
  return null
}

export function paulLinkForPerson(slug: string): PaulLink | null {
  if (slug === 'paul') return STUDY
  return RELATIONS[slug]?.people?.includes('paul') ? STUDY : null
}

export function paulLinkForPlace(slug: string, name: string, summary: string): PaulLink | null {
  if (!tiedToPaul(slug, summary)) return null
  const city = PAUL_CITIES[slug]
  return {
    href: city ? `/paul#city-${city}` : '/paul#map',
    title: `See ${name} on the map of Paul's journeys`,
    text: 'What happened there, with the verses.',
  }
}
