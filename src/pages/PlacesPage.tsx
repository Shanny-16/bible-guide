import { useEffect } from 'react'
import { setPageMeta } from '../lib/seo'
import { PLACES, PLACE_ERAS } from '../data/places'
import { BibleMap } from '../components/BibleMap'
import { EraJumpBar } from '../components/EraJumpBar'
import { IndexCard } from '../components/IndexCard'
import { NoBreak } from '../components/NoBreak'

// The first era holds only four places, so the cards on screen at first can reach into the next one.
const FIRST_SCREEN = 6

export function PlacesPage() {
  useEffect(() => {
    setPageMeta(
      'Places of the Bible · Bible Notes',
      'Where the story of the Bible happened, in the order it happened: each place on a map, with what it is today and where to read about it.',
    )
  }, [])

  const erasWithPlaces = PLACE_ERAS.map((era) => ({ era, places: PLACES.filter((p) => p.era === era.id) })).filter(
    (g) => g.places.length > 0,
  ).map((g, gi, all) => ({ ...g, before: all.slice(0, gi).reduce((n, prev) => n + prev.places.length, 0) }))

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-heading text-2xl font-semibold text-ink sm:text-3xl">Places of the Bible</h1>
        <p className="mt-1 text-[0.9375rem] text-muted">Where the story happened, in the order it happened.</p>
      </div>

      <div>
        <BibleMap interactive />
        <p className="mt-1.5 text-center text-xs text-muted">Tap a dot to open that place.</p>
      </div>

      <EraJumpBar eras={PLACE_ERAS} />

      <div className="flex flex-col gap-8">
        {erasWithPlaces.map(({ era, places, before }) => (
          <section key={era.id} id={`era-${era.id}`}>
            <div className="rounded-card border border-major-deep/20 bg-major-soft px-4 py-3">
              <h2 className="font-heading text-lg font-semibold text-major-deep">{era.name}</h2>
              <p className="text-sm text-major-deep">
                <NoBreak text={era.dates} />
              </p>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
              {places.map((place, i) => (
                <IndexCard
                  key={place.slug}
                  to={`/places/${place.slug}`}
                  slug={place.slug}
                  name={place.name}
                  tagline={place.tagline}
                  meta={place.today === place.name ? undefined : place.today}
                  priority={before + i < FIRST_SCREEN}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
