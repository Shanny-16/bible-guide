import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import coastline from '../data/coastline.json'
import { PLACES, placeBySlug } from '../data/places'
import type { Place } from '../data/places'
import { CloseIcon } from './icons'

interface BibleMapProps {
  /** Slug of the place to highlight with a pin, e.g. from PlacePage. */
  highlight?: string
  /** When true, tapping the map opens the place under the finger, or offers a choice when several are close together. */
  interactive?: boolean
  className?: string
}

// --- projection: matches scripts/build-coastline.mjs -----------------------------------------
const LON_MIN = 8
const LON_MAX = 52
const LAT_MIN = 26
const LAT_MAX = 44
const VIEW_W = 1000
const VIEW_H = 500

function project(lon: number, lat: number): [number, number] {
  const x = ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * VIEW_W
  const y = ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * VIEW_H
  return [x, y]
}

// A tap picks up every dot within this many screen pixels, whatever size the map is drawn at.
const TAP_REACH_PX = 24
// The "Which place?" list needs this much room on screen for its heading and first row of names to be noticed.
const CHOOSER_PEEK_PX = 110
// Israel's places sit so close together that a tap there reaches most of them, so the list starts with the nearest few.
const FIRST_CHOICES = 6
// Dots never get smaller than this on screen, so they stay visible on a phone.
const MIN_DOT_RADIUS_PX = 4
// On a place page the other dots are only background, so they may be smaller than the ones people tap.
const MIN_BACKGROUND_DOT_RADIUS_PX = 2.5
const MIN_PIN_RADIUS_PX = 6
// Map words never get smaller than this on screen, however small the map is drawn.
const REGION_LABEL_PX = 10
const PLACE_LABEL_PX = 11
const PIN_LABEL_PX = 13
const INSET_PIN_LABEL_PX = 12

// --- "Around Jerusalem" inset projection ------------------------------------------------------
const INSET_LON_MIN = 34.5
const INSET_LON_MAX = 35.9
const INSET_LAT_MIN = 31.3
const INSET_LAT_MAX = 32.97
const INSET_W = 345
const INSET_H = 480
const INSET_MAX_HEIGHT_PX = 480

function projectInset(lon: number, lat: number): [number, number] {
  const x = ((lon - INSET_LON_MIN) / (INSET_LON_MAX - INSET_LON_MIN)) * INSET_W
  const y = ((INSET_LAT_MAX - lat) / (INSET_LAT_MAX - INSET_LAT_MIN)) * INSET_H
  return [x, y]
}

// The river runs into the north end of the Dead Sea.
const JORDAN_START = projectInset(35.55, 32.7)
const JORDAN_BEND = projectInset(35.55, 31.84)
const JORDAN_END = projectInset(35.52, 31.74)
const DEAD_SEA_CENTER = projectInset(35.5, 31.545)
const DEAD_SEA_RX = 17
const DEAD_SEA_RY = 62

function inInsetBounds(lon: number, lat: number): boolean {
  return lon >= INSET_LON_MIN && lon <= INSET_LON_MAX && lat >= INSET_LAT_MIN && lat <= INSET_LAT_MAX
}

const JERUSALEM = placeBySlug('jerusalem')
const JERUSALEM_COORDS = JERUSALEM?.coords

// Places whose distance from Jerusalem isn't meaningful because they sit inside it.
const INSIDE_JERUSALEM_SLUGS = new Set(['jerusalem', 'the-temple', 'mount-of-olives', 'golgotha'])

// A handful of subtle orientation labels: [text, lon, lat, anchor].
const ORIENTATION_LABELS: Array<{ text: string; lon: number; lat: number }> = [
  { text: 'MEDITERRANEAN SEA', lon: 19, lat: 35.5 },
  { text: 'EGYPT', lon: 29.5, lat: 27 },
  { text: 'MESOPOTAMIA', lon: 43.5, lat: 33.5 },
  { text: 'ASIA MINOR', lon: 32, lat: 39.2 },
  { text: 'GREECE', lon: 22, lat: 39.3 },
  { text: 'ITALY', lon: 13, lat: 42.8 },
]

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function roundTo(n: number, step: number): number {
  return Math.round(n / step) * step
}

interface Box {
  left: number
  top: number
  right: number
  bottom: number
}

interface LabelRow {
  slug: string
  name: string
  fontSize: number
  bold?: boolean
}

interface LabelStack {
  /** The spot the names belong to. */
  x: number
  y: number
  /** Space between that spot and the names, enough to clear its dot or pin. */
  gap: number
  rows: LabelRow[]
}

interface PlacedLabel extends LabelRow {
  x: number
  y: number
  anchor: 'start' | 'middle' | 'end'
}

const boxAround = (x: number, y: number, radius: number): Box => ({
  left: x - radius,
  top: y - radius,
  right: x + radius,
  bottom: y + radius,
})

function overlapArea(a: Box, b: Box): number {
  const width = Math.min(a.right, b.right) - Math.max(a.left, b.left)
  const height = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
  return width > 0 && height > 0 ? width * height : 0
}

// Tries the names beside, above and below their spot and keeps the position that stays inside the frame and covers
// the least of what is already drawn. Earlier options win ties, so names sit to the right when nothing is in the way.
function placeLabels(stack: LabelStack, taken: Box[], frame: Box): { labels: PlacedLabel[]; box: Box } {
  const { x, y, gap, rows } = stack
  const rowHeight = (row: LabelRow) => row.fontSize * 1.2
  const width = Math.max(...rows.map((row) => (row.name.length + 1) * row.fontSize * 0.52))
  const height = rows.reduce((sum, row) => sum + rowHeight(row), 0)
  const nudge = rows[0].fontSize / 3

  const options: Array<{ anchor: PlacedLabel['anchor']; x: number; centerY: number }> = []
  for (const steps of [0, -1, 1, -2, 2, -3, 3, -4, 4]) {
    options.push({ anchor: 'start', x: x + gap, centerY: y + steps * nudge })
    options.push({ anchor: 'end', x: x - gap, centerY: y + steps * nudge })
  }
  options.push({ anchor: 'middle', x, centerY: y + gap + height / 2 })
  options.push({ anchor: 'middle', x, centerY: y - gap - height / 2 })

  const boxOf = (option: (typeof options)[number]): Box => {
    const left = option.anchor === 'start' ? option.x : option.anchor === 'end' ? option.x - width : option.x - width / 2
    return { left, top: option.centerY - height / 2, right: left + width, bottom: option.centerY + height / 2 }
  }
  const cost = (box: Box, order: number) => {
    const outside = width * height - overlapArea(box, frame)
    return outside * 100 + taken.reduce((sum, other) => sum + overlapArea(box, other), 0) + order
  }

  let best = options[0]
  let bestCost = Infinity
  options.forEach((option, order) => {
    const optionCost = cost(boxOf(option), order)
    if (optionCost < bestCost) {
      best = option
      bestCost = optionCost
    }
  })

  let top = best.centerY - height / 2
  const labels = rows.map((row) => {
    const middle = top + rowHeight(row) / 2
    top += rowHeight(row)
    return { ...row, x: best.x, y: middle + row.fontSize * 0.35, anchor: best.anchor }
  })
  return { labels, box: boxOf(best) }
}

interface DotProps {
  slug: string
  name: string
  lon: number
  lat: number
  project: (lon: number, lat: number) => [number, number]
  /** Dot radius in map units. */
  radius?: number
  interactive?: boolean
  onNavigate?: (slug: string) => void
}

function PlaceDot({ slug, name, lon, lat, project, radius = 4, interactive, onNavigate }: DotProps) {
  const [x, y] = project(lon, lat)
  const circle = (
    <circle cx={x} cy={y} r={radius} fill="var(--color-major-deep)" stroke="#fff" strokeWidth={radius * 0.375} />
  )

  if (interactive) {
    return (
      <a
        href={`/places/${slug}`}
        onClick={(e) => {
          e.preventDefault()
          // detail 0 means the keyboard or a screen reader chose this very link. A tap or a mouse click goes on to
          // the map instead, because the dot on top is not always the one that was meant.
          if (e.detail !== 0) return
          e.stopPropagation()
          onNavigate?.(slug)
        }}
        aria-label={name}
      >
        <title>{name}</title>
        {circle}
      </a>
    )
  }

  return (
    <g>
      <title>{name}</title>
      {circle}
    </g>
  )
}

function HighlightPin({ x, y, radius }: { x: number; y: number; radius: number }) {
  const strokeWidth = (radius * 2) / 7
  return (
    <g>
      <circle
        cx={x}
        cy={y}
        r={radius}
        className="map-pulse-ring"
        fill="none"
        stroke="var(--color-gospels-deep)"
        strokeWidth={strokeWidth}
      />
      <circle cx={x} cy={y} r={radius} fill="var(--color-gospels-deep)" stroke="#fff" strokeWidth={strokeWidth} />
    </g>
  )
}

function PlaceLabel({ label, halo }: { label: PlacedLabel; halo: string }) {
  return (
    <text
      x={label.x}
      y={label.y}
      textAnchor={label.anchor}
      fontSize={label.fontSize}
      fontWeight={label.bold ? 700 : undefined}
      fill="var(--color-ink)"
      stroke={halo}
      strokeWidth={label.fontSize * 0.25}
      paintOrder="stroke"
    >
      {label.name}
    </text>
  )
}

export function BibleMap({ highlight, interactive, className }: BibleMapProps) {
  const navigate = useNavigate()
  const handleNavigate = (slug: string) => navigate(`/places/${slug}`)

  const highlightPlace = highlight ? placeBySlug(highlight) : undefined

  const placesWithCoords = useMemo(() => PLACES.filter((p) => p.coords), [])

  const mapRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const chooserRef = useRef<HTMLDivElement>(null)
  const [mapWidth, setMapWidth] = useState(VIEW_W)
  const [choices, setChoices] = useState<Place[] | null>(null)
  const [showAllChoices, setShowAllChoices] = useState(false)

  useLayoutEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const measure = () => setMapWidth(svg.getBoundingClientRect().width || VIEW_W)
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(svg)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const chooser = chooserRef.current
    if (!choices || !chooser) return
    // The page stays still when the list opens, so a second quick tap lands on the same spot of the map and not on
    // whatever a jump would have put under the finger. It only moves when the list would open out of sight.
    chooser.focus({ preventScroll: true })
    if (chooser.getBoundingClientRect().top > window.innerHeight - CHOOSER_PEEK_PX) {
      chooser.scrollIntoView({ block: 'nearest' })
    }
  }, [choices])

  const unitsPerPx = VIEW_W / mapWidth
  const dotRadius = Math.max(4, (interactive ? MIN_DOT_RADIUS_PX : MIN_BACKGROUND_DOT_RADIUS_PX) * unitsPerPx)
  const pinRadius = Math.max(7, MIN_PIN_RADIUS_PX * unitsPerPx)
  const regionFontSize = Math.max(10, REGION_LABEL_PX * unitsPerPx)

  const handleMapClick = (e: MouseEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const scale = box.width / VIEW_W
    const inReach = placesWithCoords
      .map((place) => {
        const [x, y] = project(place.coords![1], place.coords![0])
        return { place, distance: Math.hypot(box.left + x * scale - e.clientX, box.top + y * scale - e.clientY) }
      })
      .filter((hit) => hit.distance <= TAP_REACH_PX)
      // The Temple, Golgotha and the Mount of Olives share Jerusalem's dot, so the city itself goes first.
      .map((hit) => (hit.place.slug === 'jerusalem' ? { ...hit, distance: hit.distance - 3 } : hit))
      .sort((a, b) => a.distance - b.distance)
      .map((hit) => hit.place)
    if (inReach.length === 1) handleNavigate(inReach[0].slug)
    else if (inReach.length > 1) {
      setShowAllChoices(false)
      setChoices(inReach)
    }
  }

  const closeChooser = () => {
    setChoices(null)
    mapRef.current?.focus({ preventScroll: true })
  }

  const distanceLine = useMemo(() => {
    if (!highlightPlace || !highlightPlace.coords || !JERUSALEM_COORDS) return null
    if (highlightPlace.slug === 'jerusalem') return null
    if (INSIDE_JERUSALEM_SLUGS.has(highlightPlace.slug)) {
      return `${highlightPlace.name} · in Jerusalem`
    }
    const [lat1, lon1] = highlightPlace.coords
    const [lat2, lon2] = JERUSALEM_COORDS
    const km = haversineKm(lat1, lon1, lat2, lon2)
    const miles = km * 0.621371
    // Rounding a short distance to the nearest ten made the two figures disagree.
    const step = km < 100 ? 1 : 10
    return `${highlightPlace.name} · about ${roundTo(km, step).toLocaleString()} km (${roundTo(miles, step).toLocaleString()} miles) from Jerusalem in a straight line`
  }, [highlightPlace])

  const showInset = useMemo(() => {
    if (!highlightPlace?.coords || !JERUSALEM_COORDS) return false
    const [lat, lon] = highlightPlace.coords
    const [jLat, jLon] = JERUSALEM_COORDS
    const dist = Math.sqrt((lat - jLat) ** 2 + (lon - jLon) ** 2)
    return dist <= 1.5
  }, [highlightPlace])

  const insetPlaces = useMemo(() => {
    if (!showInset) return []
    return placesWithCoords.filter((p) => p.coords && inInsetBounds(p.coords[1], p.coords[0]))
  }, [showInset, placesWithCoords])

  const pinLabels = useMemo(() => {
    if (!highlightPlace?.coords) return []
    const [x, y] = project(highlightPlace.coords[1], highlightPlace.coords[0])
    const regionBoxes = ORIENTATION_LABELS.map((l) => {
      const [centerX, baseline] = project(l.lon, l.lat)
      const halfWidth = l.text.length * regionFontSize * 0.37
      return { left: centerX - halfWidth, top: baseline - regionFontSize, right: centerX + halfWidth, bottom: baseline + 2 }
    })
    const dotBoxes = placesWithCoords
      .filter((p) => p.slug !== highlightPlace.slug)
      .map((p) => boxAround(...project(p.coords![1], p.coords![0]), dotRadius))
    const fontSize = Math.max(13, PIN_LABEL_PX * unitsPerPx)
    return placeLabels(
      { x, y, gap: pinRadius * 1.7, rows: [{ slug: highlightPlace.slug, name: highlightPlace.name, fontSize, bold: true }] },
      [...regionBoxes, ...dotBoxes],
      { left: 0, top: 0, right: VIEW_W, bottom: VIEW_H },
    ).labels
  }, [highlightPlace, placesWithCoords, unitsPerPx, regionFontSize, dotRadius, pinRadius])

  const insetLabels = useMemo(() => {
    if (!showInset || !highlightPlace) return []
    // The close-up is as wide as the main map until it reaches its height limit.
    const insetUnitsPerPx = 1 / Math.min(mapWidth / INSET_W, INSET_MAX_HEIGHT_PX / INSET_H)
    const stacks: LabelStack[] = []
    const taken: Box[] = [
      { left: JORDAN_START[0] - 2, top: JORDAN_START[1], right: JORDAN_START[0] + 2, bottom: JORDAN_END[1] },
    ]
    for (const p of insetPlaces) {
      const [x, y] = projectInset(p.coords![1], p.coords![0])
      const bold = p.slug === highlightPlace.slug
      const row = { slug: p.slug, name: p.name, fontSize: (bold ? INSET_PIN_LABEL_PX : PLACE_LABEL_PX) * insetUnitsPerPx, bold }
      taken.push(boxAround(x, y, bold ? 10 : 8))
      // Jerusalem, the Temple, the Mount of Olives and Golgotha share one spot at this scale, so their names are stacked.
      const shared = stacks.find((stack) => Math.hypot(stack.x - x, stack.y - y) < 14)
      if (shared) {
        if (bold) {
          shared.rows.unshift(row)
          shared.gap = 12
        } else {
          shared.rows.push(row)
        }
      } else {
        stacks.push({ x, y, gap: bold ? 12 : 9, rows: [row] })
      }
    }
    // The biggest stack has the fewest places to go, so it chooses first.
    stacks.sort((a, b) => b.rows.length - a.rows.length)
    return stacks.flatMap((stack) => {
      const { labels, box } = placeLabels(stack, taken, { left: 0, top: 0, right: INSET_W, bottom: INSET_H })
      taken.push(box)
      return labels
    })
  }, [showInset, insetPlaces, highlightPlace, mapWidth])

  return (
    <div className={className}>
      <div
        ref={mapRef}
        tabIndex={interactive ? -1 : undefined}
        className="overflow-hidden rounded-card border border-ink/10 bg-white shadow-sm outline-none"
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          role={interactive ? 'group' : 'img'}
          aria-label="Map of Bible lands"
          className={`block h-auto w-full ${interactive ? 'touch-manipulation' : ''}`}
          onClick={interactive ? handleMapClick : undefined}
        >
          <rect x={0} y={0} width={VIEW_W} height={VIEW_H} fill="#EAF3FB" />
          {coastline.paths.map((d, i) => (
            <path key={i} d={d} fill="#F4ECDC" stroke="#C9B98F" strokeWidth={0.6} />
          ))}

          {ORIENTATION_LABELS.map((l) => {
            const [x, y] = project(l.lon, l.lat)
            return (
              <text
                key={l.text}
                x={x}
                y={y}
                textAnchor="middle"
                fontSize={regionFontSize}
                letterSpacing="0.06em"
                fill="var(--color-muted)"
              >
                {l.text}
              </text>
            )
          })}

          {placesWithCoords
            .filter((p) => p.slug !== highlightPlace?.slug)
            .map((p) => (
              <PlaceDot
                key={p.slug}
                slug={p.slug}
                name={p.name}
                lon={p.coords![1]}
                lat={p.coords![0]}
                project={project}
                radius={dotRadius}
                interactive={interactive}
                onNavigate={handleNavigate}
              />
            ))}

          {highlightPlace?.coords &&
            (() => {
              const [x, y] = project(highlightPlace.coords[1], highlightPlace.coords[0])
              return <HighlightPin key={highlightPlace.slug} x={x} y={y} radius={pinRadius} />
            })()}

          {pinLabels.map((l) => (
            <PlaceLabel key={l.slug} label={l} halo="#fff" />
          ))}
        </svg>
      </div>

      {interactive && (
        <p role="status" className="sr-only">
          {choices ? `${choices.length} places are close together here.` : ''}
        </p>
      )}

      {choices && (
        <div
          ref={chooserRef}
          role="group"
          aria-labelledby="map-chooser-title"
          tabIndex={-1}
          onKeyDown={(e) => {
            if (e.key === 'Escape') closeChooser()
          }}
          className="mt-3 rounded-card border border-ink/10 bg-white p-3 outline-none"
        >
          <div className="flex items-center justify-between gap-3">
            <p id="map-chooser-title" className="font-heading text-[1.0625rem] font-semibold text-ink">
              Which place?
            </p>
            <button
              type="button"
              onClick={closeChooser}
              aria-label="Close"
              className="-my-1 -mr-1 inline-flex h-11 w-11 items-center justify-center rounded-full text-muted hover:bg-ink/5 hover:text-ink active:bg-ink/5"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-1 flex flex-wrap gap-2">
            {(showAllChoices ? choices : choices.slice(0, FIRST_CHOICES)).map((place) => (
              <Link
                key={place.slug}
                to={`/places/${place.slug}`}
                className="inline-flex min-h-[44px] items-center rounded-full border border-ink/15 bg-white px-3.5 py-1.5 text-sm font-semibold text-ink transition-colors hover:bg-cream active:bg-cream"
              >
                {place.name}
              </Link>
            ))}
            {!showAllChoices && choices.length > FIRST_CHOICES && (
              <button
                type="button"
                onClick={() => {
                  setShowAllChoices(true)
                  chooserRef.current?.focus({ preventScroll: true })
                }}
                className="inline-flex min-h-[44px] items-center px-2 py-1.5 text-sm font-semibold text-ink underline underline-offset-4"
              >
                Show all {choices.length}
              </button>
            )}
          </div>
        </div>
      )}

      {distanceLine && <p className="mt-2 text-xs text-muted">{distanceLine}</p>}

      {showInset && highlightPlace?.coords && (
        <div className="mt-3">
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">Around Jerusalem</p>
          <div className="overflow-hidden rounded-card border border-dashed border-ink/20 bg-[#F4ECDC]">
            <svg
              viewBox={`0 0 ${INSET_W} ${INSET_H}`}
              role="img"
              aria-label="Map of places near Jerusalem"
              className="block h-auto w-full"
              style={{ maxHeight: INSET_MAX_HEIGHT_PX, margin: '0 auto' }}
            >
              {/* Jordan River, roughly */}
              <polyline
                points={[JORDAN_START, JORDAN_BEND, JORDAN_END].map((point) => point.join(',')).join(' ')}
                fill="none"
                stroke="#BBD9EE"
                strokeWidth={4}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Dead Sea, roughly */}
              <ellipse cx={DEAD_SEA_CENTER[0]} cy={DEAD_SEA_CENTER[1]} rx={DEAD_SEA_RX} ry={DEAD_SEA_RY} fill="#BBD9EE" />

              {insetPlaces
                .filter((p) => p.slug !== highlightPlace.slug)
                .map((p) => (
                  <PlaceDot
                    key={p.slug}
                    slug={p.slug}
                    name={p.name}
                    lon={p.coords![1]}
                    lat={p.coords![0]}
                    project={projectInset}
                  />
                ))}

              {(() => {
                const [x, y] = projectInset(highlightPlace.coords[1], highlightPlace.coords[0])
                return <HighlightPin key={highlightPlace.slug} x={x} y={y} radius={7} />
              })()}

              {insetLabels.map((l) => (
                <PlaceLabel key={l.slug} label={l} halo="#F4ECDC" />
              ))}
            </svg>
          </div>
        </div>
      )}
    </div>
  )
}
