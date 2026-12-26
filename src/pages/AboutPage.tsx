import { useEffect } from 'react'
import { resetAllProgress, useVersion } from '../lib/storage'
import { ExternalLink } from '../components/ExternalLink'
import { VersionPicker } from '../components/VersionPicker'
import { InstallAppEntry } from '../components/InstallBanner'
import { setPageMeta } from '../lib/seo'

export function AboutPage() {
  const { version, setVersion } = useVersion()

  useEffect(() => {
    setPageMeta(
      'About · Bible Notes',
      "Bible Notes is a simple guide for every Christian who wants to learn more about God's Word. No login and no account.",
    )
  }, [])

  function handleReset() {
    const confirmed = window.confirm('Reset your reading progress on this device? This cannot be undone.')
    if (confirmed) {
      resetAllProgress()
      window.location.reload()
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-2">
        <h1 className="font-heading text-2xl font-semibold text-ink">About this guide</h1>
        <p className="text-[0.9375rem] text-ink">
          Bible Notes is for every Christian who wants to learn more about God's Word. It has a page for each of
          the 66 books (date, authorship, a short summary and key passages), plus the people, the places, the
          storyline and timeline, and a study of Paul, all easy to check on a phone, with search across books,
          people and places. No login and no account.
          Your reading progress is saved only on your device. When you open a verse, the reference is sent to
          bible-api.com to fetch the text.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-xl font-semibold text-ink">How to read the dates and authorship lines</h2>
        <dl className="flex flex-col gap-3 rounded-card border border-ink/10 bg-white p-4">
          <div>
            <dt className="font-semibold text-ink">"Trad."</dt>
            <dd className="text-[0.9375rem] text-muted">Short for traditional attribution — what the church has historically believed about who wrote a book.</dd>
          </div>
          <div>
            <dt className="font-semibold text-ink">"debated"</dt>
            <dd className="text-[0.9375rem] text-muted">Scholars disagree on the date or author; this guide notes the disagreement rather than picking a side.</dd>
          </div>
          <div>
            <dt className="font-semibold text-ink">"c."</dt>
            <dd className="text-[0.9375rem] text-muted">Short for circa — approximately.</dd>
          </div>
        </dl>
        <p className="text-sm text-muted">
          Throughout, this guide summarizes both traditional and scholarly views side by side, without taking sides.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-xl font-semibold text-ink">Bible version</h2>
        <p className="text-sm text-muted">Used for every Bible Gateway link. The verse pop-up shows World English Bible or King James text. Saved on this device.</p>
        <div className="max-w-xs">
          <VersionPicker value={version} onChange={setVersion} id="about-version" />
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-xl font-semibold text-ink">Sources</h2>
        <ul className="flex flex-col gap-1.5 text-[0.9375rem]">
          <li>
            <ExternalLink href="https://www.biblegateway.com">Bible Gateway</ExternalLink> — full Bible text in many versions.
          </li>
          <li>
            <ExternalLink href="https://bibleproject.com">BibleProject</ExternalLink> — short overview videos for every book.
          </li>
          <li>
            <ExternalLink href="https://enduringword.com">Enduring Word</ExternalLink> — chapter-by-chapter commentary by David Guzik.
          </li>
        </ul>
        <p className="text-sm text-muted">
          Verse text in the pop-up comes from <ExternalLink href="https://bible-api.com">bible-api.com</ExternalLink> (World English
          Bible and King James Version, both public domain). For NIV and other modern versions, use the Bible Gateway link.
        </p>
        <p className="text-sm text-muted">
          Pictures on the People and Places pages come from{' '}
          <ExternalLink href="https://commons.wikimedia.org">Wikimedia Commons</ExternalLink>: public-domain artwork (many by
          Gustave Doré) and freely licensed photos, credited under each picture.
        </p>
      </section>

      <InstallAppEntry />

      <section className="flex flex-col gap-2 rounded-card border border-history-deep/25 bg-history-soft/40 p-4">
        <h2 className="font-heading text-lg font-semibold text-history-deep">Reset my progress</h2>
        <p className="text-sm text-ink">Clears which books you've marked as read, on this device only.</p>
        <button
          type="button"
          onClick={handleReset}
          className="mt-1 inline-flex min-h-[44px] w-fit items-center rounded-full border border-history-deep/40 bg-white px-4 text-sm font-semibold text-history-deep hover:bg-history-soft"
        >
          Reset my progress
        </button>
      </section>
    </div>
  )
}
