import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

/**
 * Scrolls to the top whenever the route changes through a link (PUSH/REPLACE), so opening a related
 * person, place or book always starts at the top of that page. Back/forward (POP) is left alone so
 * the browser restores the position the reader was at.
 *
 * The one exception is opening a shared or bookmarked address that ends in #something: the browser looks for
 * that section before the app has drawn it, so the jump is made here. A reload or a return from another site
 * keeps the browser's own restored position.
 *
 * On every page change, Back included, focus moves to the new page and its title is announced, so keyboard and
 * screen-reader users are not left on a link that has gone.
 */
export function ScrollToTop() {
  const { pathname } = useLocation()
  const navigationType = useNavigationType()
  const firstRun = useRef(true)
  const lastPath = useRef(pathname)
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    if (lastPath.current === pathname) return
    lastPath.current = pathname
    setAnnouncement('')
    // A moment later: by then the new page has set its title and a closing search panel has let go of focus.
    const timer = window.setTimeout(() => {
      document.getElementById('main')?.focus({ preventScroll: true })
      setAnnouncement(document.title)
    }, 50)
    return () => window.clearTimeout(timer)
  }, [pathname])

  useEffect(() => {
    const isFirstRun = firstRun.current
    firstRun.current = false
    if (navigationType === 'POP') {
      const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
      if (isFirstRun && window.location.hash && entry?.type === 'navigate') {
        document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' as ScrollBehavior })
      }
      return
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])
  return (
    <p role="status" className="sr-only">
      {announcement}
    </p>
  )
}
