import { ExternalLink } from './ExternalLink'

export function Footer() {
  return (
    <footer className="mt-12 border-t border-ink/10 bg-cream">
      <div className="mx-auto max-w-4xl px-4 py-6 text-sm text-muted sm:px-6">
        <p className="flex flex-wrap items-center gap-x-4 sm:gap-x-2">
          <span>Sources:</span>
          <ExternalLink href="https://www.biblegateway.com" className="min-h-[44px] text-muted">
            Bible Gateway
          </ExternalLink>
          <span aria-hidden="true" className="max-sm:hidden">·</span>
          <ExternalLink href="https://bibleproject.com" className="min-h-[44px] text-muted">
            BibleProject
          </ExternalLink>
          <span aria-hidden="true" className="max-sm:hidden">·</span>
          <ExternalLink href="https://enduringword.com" className="min-h-[44px] text-muted">
            Enduring Word
          </ExternalLink>
        </p>
        {/* The back-to-top button floats over this corner on phones, so the sentence keeps clear of it. */}
        <p className="mt-1 max-sm:pr-14">Made with love for everyone who wants to learn more about God's Word.</p>
      </div>
    </footer>
  )
}
