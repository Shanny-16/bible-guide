import type { MouseEvent } from 'react'

interface EraLike {
  id: string
  name: string
}

interface EraJumpBarProps {
  eras: EraLike[]
}

/**
 * Moves to the section without touching the address, so a chip never adds a step to the Back button.
 * Focus goes to the section's heading, so Tab and screen readers carry on from there.
 */
function jumpToEra(e: MouseEvent<HTMLAnchorElement>, id: string) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  const section = document.getElementById(id)
  if (!section) return
  e.preventDefault()
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const heading = section.querySelector<HTMLElement>('h2') ?? section
  heading.tabIndex = -1
  heading.focus({ preventScroll: true })
  section.scrollIntoView({ behavior: (reduced ? 'instant' : 'smooth') as ScrollBehavior })
}

/** A row of chips that jump-scroll to each era's section further down the page. */
export function EraJumpBar({ eras }: EraJumpBarProps) {
  return (
    <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 py-1 scrollbar-none sm:-mx-6 sm:flex-wrap sm:overflow-visible sm:px-6">
      {eras.map((era) => (
        <a
          key={era.id}
          href={`#era-${era.id}`}
          onClick={(e) => jumpToEra(e, `era-${era.id}`)}
          className="flex min-h-[44px] shrink-0 items-center rounded-full border border-ink/15 bg-white px-3.5 text-sm font-semibold text-ink transition hover:bg-cream active:scale-[0.97]"
        >
          {era.name}
        </a>
      ))}
    </div>
  )
}
