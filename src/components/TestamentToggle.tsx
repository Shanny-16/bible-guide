import { useRef } from 'react'
import type { KeyboardEvent } from 'react'

export type TestamentFilter = 'ALL' | 'OT' | 'NT'

interface TestamentToggleProps {
  value: TestamentFilter
  onChange: (value: TestamentFilter) => void
}

const OPTIONS: Array<{ value: TestamentFilter; label: string }> = [
  { value: 'ALL', label: 'All' },
  { value: 'OT', label: 'Old Testament' },
  { value: 'NT', label: 'New Testament' },
]

export function TestamentToggle({ value, onChange }: TestamentToggleProps) {
  const buttons = useRef<Array<HTMLButtonElement | null>>([])

  // A radio group is one Tab stop; the arrow keys move between its options.
  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const current = OPTIONS.findIndex((o) => o.value === value)
    let next = -1
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (current + 1) % OPTIONS.length
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (current - 1 + OPTIONS.length) % OPTIONS.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = OPTIONS.length - 1
    if (next < 0) return
    e.preventDefault()
    onChange(OPTIONS[next].value)
    buttons.current[next]?.focus()
  }

  return (
    <div role="radiogroup" aria-label="Filter by testament" onKeyDown={onKeyDown} className="flex flex-wrap rounded-[27px] border border-ink/15 bg-white p-1">
      {OPTIONS.map((opt, i) => {
        const isActive = value === opt.value
        return (
          <button
            key={opt.value}
            ref={(el) => {
              buttons.current[i] = el
            }}
            type="button"
            role="radio"
            aria-checked={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(opt.value)}
            className={`min-h-[44px] flex-1 rounded-full px-1 text-sm font-semibold leading-tight transition active:scale-[0.97] ${
              isActive ? 'bg-major-soft text-major-deep ring-1 ring-inset ring-major-deep/70' : 'text-muted hover:text-ink'
            }`}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}
