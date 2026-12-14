import { ExternalLink } from './ExternalLink'

export function Footer() {
  return (
    <footer className="mt-12 border-t border-ink/10 bg-cream">
      <div className="mx-auto max-w-4xl px-4 py-6 text-sm text-muted sm:px-6">
        <p className="flex flex-wrap items-center gap-x-2">
          <span>Sources:</span>
          <ExternalLink href="https://www.biblegateway.com" className="min-h-[44px] text-muted">
            Bible Gateway
          </ExternalLink>
          <span aria-hidden="true">·</span>
          <ExternalLink href="https://bibleproject.com" className="min-h-[44px] text-muted">
            BibleProject
          </ExternalLink>
          <span aria-hidden="true">·</span>
          <ExternalLink href="https://enduringword.com" className="min-h-[44px] text-muted">
            Enduring Word
          </ExternalLink>
        </p>
        <p className="mt-1">Made with love for everyone who wants to learn more about God's Word.</p>
      </div>
    </footer>
  )
}
