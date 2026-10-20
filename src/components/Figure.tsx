import { useLayoutEffect, useRef, useState } from 'react'
import { getImage } from '../lib/images'
import { BookOpenIcon } from './icons'

interface FigureProps {
  slug: string
  /** "card" = 4:3 (grid cards), "detail" = 3:2 (detail page hero). */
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

/**
 * A fixed-aspect-ratio image box so layout never jumps whether or not an image has resolved yet.
 * Shows a cream placeholder with a small book icon when there is no image for this slug.
 * The picture fades in when it arrives instead of popping.
 */
export function Figure({ slug, variant = 'card', className, priority = variant === 'detail' }: FigureProps) {
  const image = getImage(slug)
  const aspect = variant === 'detail' ? 'aspect-[3/2]' : 'aspect-[4/3]'
  const [loaded, setLoaded] = useState(false)
  const imgRef = useRef<HTMLImageElement>(null)

  // A picture that is already cached shows at once (no fade); this runs before the first paint.
  useLayoutEffect(() => {
    const el = imgRef.current
    if (el && el.complete && el.naturalWidth > 0) setLoaded(true)
  }, [])

  return (
    <div className={className}>
      <div className={`${aspect} w-full overflow-hidden rounded-card border border-ink/10 bg-cream`}>
        {image ? (
          <img
            ref={imgRef}
            src={variant === 'card' ? thumbSrc(image.file) : imageSrc(image.file)}
            alt={variant === 'detail' ? image.title : ''}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : undefined}
            decoding="async"
            onLoad={() => setLoaded(true)}
            className={`h-full w-full object-cover transition-opacity duration-200 ${loaded ? 'opacity-100' : 'opacity-0'}`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <BookOpenIcon className="h-8 w-8 text-ink/20" />
          </div>
        )}
      </div>
      {variant === 'detail' && image && (
        <p className="mt-1.5 break-words text-xs text-muted">
          Image:{' '}
          <a href={image.source} target="_blank" rel="noopener" className="underline decoration-1 underline-offset-2 hover:decoration-2">
            {[image.title, image.author, image.license].filter(Boolean).join(' · ')}
          </a>
        </p>
      )}
    </div>
  )
}
