'use client'
// Filter chips for the brands hub: show the brand cards that service one kind of equipment. Cards carry their kinds
// in data-cats; a header link such as /brands/#furnace opens the hub with that chip on.
import {useEffect, useRef, useState, type ReactNode} from 'react'

type Chip = {key: string; label: string; count: number}

export function BrandFilter({chips, total, children}: {chips: Chip[]; total: number; children: ReactNode}) {
  const [active, setActive] = useState('all')
  const grid = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fromHash = () => {
      const h = decodeURIComponent(location.hash.slice(1))
      if (h && chips.some((c) => c.key === h)) setActive(h)
    }
    fromHash()
    window.addEventListener('hashchange', fromHash)
    return () => window.removeEventListener('hashchange', fromHash)
  }, [chips])

  useEffect(() => {
    grid.current?.querySelectorAll<HTMLElement>('[data-cats]').forEach((card) => {
      const show = active === 'all' || (card.dataset.cats || '').split(' ').includes(active)
      card.classList.toggle('is-out', !show)
    })
  }, [active])

  const count = active === 'all' ? total : chips.find((c) => c.key === active)?.count || 0
  return (
    <>
      <div className="cc-toolbar">
        <div className="cc-chips" role="group" aria-label="Filter brands by equipment">
          <button type="button" className="cc-chip" aria-pressed={active === 'all'} onClick={() => setActive('all')}>All brands · {total}</button>
          {chips.map((c) => (
            <button key={c.key} type="button" className="cc-chip" aria-pressed={active === c.key} onClick={() => setActive(c.key)}>{c.label}</button>
          ))}
        </div>
        <p className="cc-result" aria-live="polite">{count} {count === 1 ? 'brand' : 'brands'}</p>
      </div>
      <div className="cc-grid" ref={grid}>{children}</div>
    </>
  )
}
