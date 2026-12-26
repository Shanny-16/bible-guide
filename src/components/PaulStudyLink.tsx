import type { PaulLink } from '../data/paulStudy'
import { ArrowRightIcon } from './icons'

/**
 * A card that opens the Paul study. The study is a separate static page (public/paul/),
 * so this is a plain link that loads the page, not an app route.
 */
export function PaulStudyLink({ link }: { link: PaulLink | null }) {
  if (!link) return null
  return (
    <a
      href={link.href}
      className="flex min-h-[44px] items-center gap-3 rounded-card bg-paul-soft px-4 py-3 text-paul-deep transition hover:brightness-[0.98] active:scale-[0.985]"
    >
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-xs font-semibold uppercase tracking-wide">Paul study</span>
        <span className="font-heading text-[1.0625rem] font-semibold leading-snug">{link.title}</span>
        <span className="text-sm">{link.text}</span>
      </span>
      <ArrowRightIcon className="h-5 w-5 shrink-0" />
    </a>
  )
}
