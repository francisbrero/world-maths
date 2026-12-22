import { useRef, type KeyboardEvent } from 'react'
import './StepTabs.css'

export interface StepTab<S extends string> {
  id: S
  label: string
}

interface StepTabsProps<S extends string> {
  steps: StepTab<S>[]
  current: S
  onSelect: (step: S) => void
  /** The id of each tab element, so the tab panel can name the current one. */
  tabId: (step: S) => string
  /** The id of the tab panel the tabs control. */
  panelId: string
}

/**
 * The card's step tabs (Story · Try it · Challenge), as an ARIA tablist: one tab in the Tab order,
 * Left/Right arrows (wrapping), Home and End move between tabs and select them.
 */
export function StepTabs<S extends string>({ steps, current, onSelect, tabId, panelId }: StepTabsProps<S>) {
  const listRef = useRef<HTMLDivElement>(null)

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const at = steps.findIndex((s) => s.id === current)
    const last = steps.length - 1
    const to =
      event.key === 'ArrowRight' ? (at === last ? 0 : at + 1)
      : event.key === 'ArrowLeft' ? (at === 0 ? last : at - 1)
      : event.key === 'Home' ? 0
      : event.key === 'End' ? last
      : null
    if (to === null) return
    event.preventDefault()
    event.stopPropagation()
    onSelect(steps[to].id)
    listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[to]?.focus()
  }

  return (
    <div ref={listRef} role="tablist" aria-label="Card steps" className="step-tabs" onKeyDown={onKeyDown}>
      {steps.map((step, i) => {
        const selected = step.id === current
        return (
          <button
            key={step.id}
            type="button"
            role="tab"
            id={tabId(step.id)}
            aria-selected={selected}
            aria-controls={panelId}
            tabIndex={selected ? 0 : -1}
            className="step-tabs__tab"
            onClick={() => onSelect(step.id)}
          >
            <span className="step-tabs__number" aria-hidden="true">
              {i + 1}
            </span>
            {step.label}
          </button>
        )
      })}
    </div>
  )
}
