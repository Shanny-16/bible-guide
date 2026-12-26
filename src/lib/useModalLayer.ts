// Shared behaviour for dialogs: page scroll lock, Escape closes only the top-most dialog,
// Tab / Shift+Tab stay inside it, and the browser's Back closes the dialog instead of leaving the page.
// One set of document-level listeners serves every open dialog.
import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { lockScroll, unlockScroll } from './scrollLock'

interface Layer {
  getDialog: () => HTMLElement | null
  close: () => void
  openedAt: number
  /** Back has already closed this one; it is only waiting for React to unmount it. */
  leaving: boolean
}

const layers: Layer[] = []

// --- Back button --------------------------------------------------------------------------------
// Each open dialog owns one history entry with the page's own address. The entry keeps the router's
// state (so the router sees the same location and nothing re-renders into a jump) plus `layer`, the
// number of dialogs open at that point. syncHistory() compares that number with the dialogs really
// open and adds or removes entries to match. It runs just after things settle, so one dialog
// replacing another in the same tick reuses the entry, and a stale entry (a reload while open,
// Forward after closing) is stepped off instead of costing the reader a dead Back press.

let syncTimer = 0
/** True while our own history.go() is on its way; the next popstate belongs to it, not to the reader. */
let stepping = false

function layerDepth(): number {
  const state = history.state as { layer?: number } | null
  return state?.layer ?? 0
}

/** True when the current history entry belongs to an open dialog, so a link followed from it should replace it. */
export function onLayerEntry(): boolean {
  return layerDepth() > 0
}

function syncHistory() {
  if (stepping) return
  const open = layers.filter((l) => !l.leaving).length
  const depth = layerDepth()
  // An address ending in "#section" makes the browser jump back to that section when the dialog's entry
  // is left, so the address lets go of it first.
  if (open > depth && location.hash) history.replaceState(history.state, '', location.pathname + location.search)
  for (let n = depth + 1; n <= open; n++) history.pushState({ ...history.state, layer: n }, '')
  if (depth > open) {
    stepping = true
    history.go(open - depth)
  }
}

function scheduleSync() {
  window.clearTimeout(syncTimer)
  syncTimer = window.setTimeout(syncHistory, 0)
}

function onPopState() {
  if (stepping) {
    stepping = false
  } else {
    for (const layer of layers.slice(layerDepth()).reverse()) {
      layer.leaving = true
      layer.close()
    }
  }
  scheduleSync()
}

window.addEventListener('popstate', onPopState)

// --- double-tap ---------------------------------------------------------------------------------

const SETTLE_MS = 300

/** The second half of a double-tap lands on whatever has just appeared under the finger: ignore it. */
function onEarlyPress(e: MouseEvent) {
  const top = layers[layers.length - 1]
  if (!top || performance.now() - top.openedAt > SETTLE_MS) return
  e.preventDefault()
  e.stopPropagation()
}

// --- keyboard -----------------------------------------------------------------------------------

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

function onKeyDown(e: KeyboardEvent) {
  const top = layers[layers.length - 1]
  if (!top) return
  if (e.key === 'Escape') {
    e.preventDefault()
    top.close()
    return
  }
  if (e.key !== 'Tab') return
  const dialog = top.getDialog()
  if (!dialog) return
  const items = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.getClientRects().length > 0)
  if (items.length === 0) {
    e.preventDefault()
    dialog.focus()
    return
  }
  const first = items[0]
  const last = items[items.length - 1]
  const active = document.activeElement as HTMLElement | null
  if (!active || !dialog.contains(active)) {
    e.preventDefault()
    ;(e.shiftKey ? last : first).focus()
  } else if (e.shiftKey && active === first) {
    e.preventDefault()
    last.focus()
  } else if (!e.shiftKey && active === last) {
    e.preventDefault()
    first.focus()
  }
}

/** Register a dialog while `open`: locks page scroll, handles Escape and Back (top-most only) and traps Tab focus. */
export function useModalLayer(open: boolean, dialogRef: RefObject<HTMLElement | null>, onClose: () => void): void {
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    scheduleSync()
    if (!open) return
    const layer: Layer = {
      getDialog: () => dialogRef.current,
      close: () => closeRef.current(),
      openedAt: performance.now(),
      leaving: false,
    }
    if (layers.length === 0) {
      document.addEventListener('keydown', onKeyDown)
      document.addEventListener('mousedown', onEarlyPress, true)
      document.addEventListener('click', onEarlyPress, true)
    }
    layers.push(layer)
    lockScroll()
    return () => {
      const i = layers.indexOf(layer)
      if (i !== -1) layers.splice(i, 1)
      if (layers.length === 0) {
        document.removeEventListener('keydown', onKeyDown)
        document.removeEventListener('mousedown', onEarlyPress, true)
        document.removeEventListener('click', onEarlyPress, true)
      }
      unlockScroll()
      scheduleSync()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])
}
