import { useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import type { OrderQuestion as Order } from '../types'
import { Button, IconButton } from '../ui'
import { moveItem, sameOrder, shuffleOrder } from './order'
import { isLocked, type QuestionViewProps } from './types'

interface Drag {
  item: string
  pointerId: number
  /** Where the pointer grabbed the row, from the row's top. */
  grabY: number
}

/**
 * Put the items in order: a shuffled list, reordered by dragging a row's grip (mouse and touch)
 * or with its Move up and Move down buttons (keyboard), then checked with Check.
 */
export function OrderQuestion({ question, status, wrong, last, onAnswer, labelledBy }: QuestionViewProps<Order>) {
  const [order, setOrder] = useState(() => (Array.isArray(last) ? last : shuffleOrder(question.items)))
  const [drag, setDrag] = useState<Drag | null>(null)
  const [dragY, setDragY] = useState(0)
  const [announcement, setAnnouncement] = useState('')
  // The row and button a keyboard move was made with, to focus again once the list has re-rendered.
  const refocus = useRef<{ item: string; move: 'up' | 'down' } | null>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const locked = isLocked(status)
  const lastWrong = wrong.at(-1)
  // The list reads as wrong until the player changes the order they checked.
  const shownWrong = (status === 'wrong' || status === 'failed') && Array.isArray(lastWrong) && sameOrder(order, lastWrong)
  const state = status === 'right' ? 'right' : shownWrong ? 'wrong' : 'idle'
  const alreadyTried = wrong.some((answer) => Array.isArray(answer) && sameOrder(answer, order))

  const rows = () => [...(listRef.current?.children ?? [])] as HTMLElement[]

  // A moved row is re-inserted in the DOM, which drops focus: put it back on the button pressed,
  // or on the other one when that end of the list disables it.
  useLayoutEffect(() => {
    const target = refocus.current
    if (!target) return
    refocus.current = null
    const row = rows()[order.indexOf(target.item)]
    const pressed = row?.querySelector<HTMLButtonElement>(`[data-move="${target.move}"]`)
    const other = row?.querySelector<HTMLButtonElement>(`[data-move="${target.move === 'up' ? 'down' : 'up'}"]`)
    ;(pressed && !pressed.disabled ? pressed : other)?.focus()
  }, [order])

  const move = (from: number, to: number) => {
    const item = order[from]
    setOrder(moveItem(order, from, to))
    setAnnouncement(`${item}: position ${to + 1} of ${order.length}`)
    return item
  }

  const onGripDown = (event: ReactPointerEvent<HTMLElement>, item: string) => {
    if (locked || drag || event.button !== 0) return
    event.preventDefault()
    // Captured by the list, not the grip: a moved row is re-inserted in the DOM, which would release it.
    listRef.current?.setPointerCapture?.(event.pointerId)
    const row = rows()[order.indexOf(item)]
    setDrag({ item, pointerId: event.pointerId, grabY: event.clientY - row.getBoundingClientRect().top })
    setDragY(0)
  }

  const onDragMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (!drag || event.pointerId !== drag.pointerId) return
    const list = rows()
    const from = order.indexOf(drag.item)
    const height = list[from].getBoundingClientRect().height
    // The row's top where the pointer wants it, and where it sits untranslated.
    const top = event.clientY - drag.grabY
    const restTop = list[from].getBoundingClientRect().top - dragY
    const middle = (el: HTMLElement) => {
      const rect = el.getBoundingClientRect()
      return rect.top + rect.height / 2
    }
    let to = from
    while (to < list.length - 1 && top + height / 2 > middle(list[to + 1])) to++
    while (to > 0 && top + height / 2 < middle(list[to - 1])) to--
    if (to === from) {
      setDragY(top - restTop)
      return
    }
    // Moving down, the row will rest where the last row it passes ends; moving up, where that row starts.
    const passed = list[to].getBoundingClientRect()
    const newRestTop = to > from ? passed.bottom - height : passed.top
    move(from, to)
    setDragY(top - newRestTop)
  }

  const onDragEnd = (event: ReactPointerEvent<HTMLElement>) => {
    if (!drag || event.pointerId !== drag.pointerId) return
    setDrag(null)
    setDragY(0)
  }

  return (
    <div className="order-question" data-state={state}>
      <ol
        ref={listRef}
        className="order-question__list"
        aria-labelledby={labelledBy}
        onPointerMove={onDragMove}
        onPointerUp={onDragEnd}
        onPointerCancel={onDragEnd}
        onLostPointerCapture={onDragEnd}
      >
        {order.map((item, i) => {
          const dragging = drag?.item === item
          return (
            <li
              key={item}
              className="order-question__item"
              data-dragging={dragging || undefined}
              style={dragging ? { transform: `translateY(${dragY}px)` } : undefined}
            >
              <span
                className="order-question__grip"
                aria-hidden="true"
                data-disabled={locked || undefined}
                onPointerDown={(event) => onGripDown(event, item)}
              >
                <svg viewBox="0 0 10 16">
                  {[3, 8, 13].flatMap((y) => [<circle key={`a${y}`} cx="2.5" cy={y} r="1.5" />, <circle key={`b${y}`} cx="7.5" cy={y} r="1.5" />])}
                </svg>
              </span>
              <span className="order-question__number" aria-hidden="true">
                {state === 'right' ? '✓' : i + 1}
              </span>
              <span className="order-question__text">{item}</span>
              <span className="order-question__moves">
                <IconButton
                  label={`Move ${item} up`}
                  data-move="up"
                  size="sm"
                  disabled={locked || i === 0}
                  onClick={() => {
                    refocus.current = { item: move(i, i - 1), move: 'up' }
                  }}
                >
                  ↑
                </IconButton>
                <IconButton
                  label={`Move ${item} down`}
                  data-move="down"
                  size="sm"
                  disabled={locked || i === order.length - 1}
                  onClick={() => {
                    refocus.current = { item: move(i, i + 1), move: 'down' }
                  }}
                >
                  ↓
                </IconButton>
              </span>
            </li>
          )
        })}
      </ol>
      <p className="order-question__announce" aria-live="polite">
        {announcement}
      </p>
      {!locked && (
        <Button className="question__check" disabled={alreadyTried} onClick={() => onAnswer(order)}>
          Check
        </Button>
      )}
    </div>
  )
}
