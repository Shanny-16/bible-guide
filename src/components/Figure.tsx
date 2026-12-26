import { useLayoutEffect, useRef, useState } from 'react'
import { getCardFocus, getImage, getShape } from '../lib/images'
import { BookOpenIcon } from './icons'

interface FigureProps {
  slug: string
  /** "card" = 4:3 (grid cards), "detail" = the picture on its own page: whole when its shape is known, else 3:2. */
  variant?: 'card' | 'detail'
  className?: string
  /** Load right away instead of lazily. Default: on for the detail hero, off for grid cards. Pass it for the first row of a grid. */
  priority?: boolean
}

/** images.json's `file` may be a bare filename ("people/david.jpg") or already rooted ("/img/people/david.jpg"). */
export function imageSrc(file: string): string {
  if (/^https?:\/\//.test(file)) return file
  const trimmed = file.replace(/^\/+/, '')
  return trimmed.startsWith('img/') ? `/${trimmed}` : `/img/${trimmed}`
}

/** Small WebP copy of a picture for grid cards and search avatars (made by scripts/make-thumbs.mjs). */
export function thumbSrc(file: string): string {
  if (/^https?:\/\//.test(file)) return file
  return imageSrc(file).replace(/\.[^./]+$/, '-440.webp')
}

/** The page for a licence named in images.json. "Public domain" and the like have none. */
function licenseUrl(license: string): string | undefined {
  if (license === 'CC0') return 'https://creativecommons.org/publicdomain/zero/1.0/'
  const cc = /^CC (BY(?:-SA)?) (\d\.\d)$/.exec(license)
  return cc ? `https://creativecommons.org/licenses/${cc[1].toLowerCase()}/${cc[2]}/` : undefined
}

/**
 * A fixed-aspect-ratio image box so layout never jumps whether or not an image has resolved yet.
 * Shows a cream placeholder with a small book icon when there is no image for this slug.
 * The picture fades in when it arrives instead of popping. If it cannot be loaded, the detail page
 * leaves the whole figure out and a card shows the placeholder.
 */
export function Figure(props: FigureProps) {
  // A new slug starts fresh, so Previous/Next never carries over the last picture or its state.
  return <FigureBox key={props.slug} {...props} />
}

function FigureBox({ slug, variant = 'card', className, priority = variant === 'detail' }: FigureProps) {
  const image = getImage(slug)
  const aspect = variant === 'detail' ? 'aspect-[3/2]' : 'aspect-[4/3]'
  const shape = variant === 'detail' ? getShape(slug) : undefined
  const focus = variant === 'card' ? getCardFocus(slug) : undefined
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const imgRef = useRef<HTMLImageElement>(null)

  // A picture that is already cached shows at once (no fade); this runs before the first paint.
  useLayoutEffect(() => {
    const el = imgRef.current
    if (el && el.complete && el.naturalWidth > 0) setLoaded(true)
  }, [])

  if (failed && variant === 'detail') return null

  const license = image && licenseUrl(image.license)
  const linkClass = 'underline decoration-1 underline-offset-2 hover:decoration-2'

  return (
    <div className={className}>
      {/* Shown whole: never wider than the file, and short enough on a phone to leave the words in sight. */}
      <div
        className={`${shape ? 'mx-auto [--cap:44vh] sm:[--cap:min(32rem,56vh)]' : `${aspect} w-full`} overflow-hidden rounded-card border border-ink/10 bg-cream`}
        style={
          shape && {
            aspectRatio: `${shape[0]} / ${shape[1]}`,
            width: `min(100%, ${shape[0]}px, calc(var(--cap) * ${shape[0] / shape[1]}))`,
          }
        }
      >
        {image && !failed ? (
          <img
            ref={imgRef}
            src={variant === 'card' ? thumbSrc(image.file) : imageSrc(image.file)}
            alt={variant === 'detail' ? (image.alt ?? image.title) : ''}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : undefined}
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            style={focus ? { objectPosition: focus } : undefined}
            className={`h-full w-full ${shape ? 'object-contain' : 'object-cover'} transition-opacity duration-200 ${loaded ? 'opacity-100' : 'opacity-0'}`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <BookOpenIcon className="h-8 w-8 text-ink/20" />
          </div>
        )}
      </div>
      {variant === 'detail' && image && (
        <p className={`mt-1.5 break-words text-xs text-muted ${shape ? 'text-center' : ''}`}>
          Image:{' '}
          <a href={image.source} target="_blank" rel="noopener" className={linkClass}>
            {[image.title, image.author.replace(/^(Unknown author)\1$/, '$1')].filter(Boolean).join(' · ')}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          {' · '}
          {license ? (
            <a href={license} target="_blank" rel="noopener license" className={linkClass}>
              {image.license}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : (
            image.license
          )}
        </p>
      )}
    </div>
  )
}
