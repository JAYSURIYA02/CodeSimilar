import { useMemo, useRef, useEffect, useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'

const viewWindow = (snapshot, radius = 6) => {
  if (!snapshot) {
    return 'B'
  }
  const start = Math.max(0, snapshot.headPos - radius)
  const end = Math.min(snapshot.cells.length - 1, snapshot.headPos + radius)
  const slice = snapshot.cells.slice(start, end + 1)

  return slice
    .map((symbol, offset) => {
      const absoluteIndex = start + offset
      const value = symbol === undefined || symbol === '' ? 'B' : String(symbol)
      return absoluteIndex === snapshot.headPos ? `[${value}]` : value
    })
    .join(' ')
}

export default function ConfigurationHistory({ steps, currentIndex, onJump }) {
  const [filter, setFilter] = useState('')
  const [compactMode, setCompactMode] = useState(false)
  const listRef = useRef(null)

  const filtered = useMemo(
    () => (steps || []).filter((step) => step.nextState.toLowerCase().includes(filter.toLowerCase())),
    [steps, filter],
  )

  const itemsToRender = compactMode ? filtered.slice(Math.max(filtered.length - 5, 0)) : filtered

  useEffect(() => {
    const container = listRef.current
    if (!container) {
      return
    }
    const active = container.querySelector('[data-active="true"]')
    if (active) {
      active.scrollIntoView({ block: 'nearest' })
    }
  }, [currentIndex])

  return (
    <section className="rounded-3xl border border-zinc-800 bg-[#111111] p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xl font-semibold text-zinc-100">Configuration History</h3>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder="Filter by state (q_normalize)"
            className="rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-200 outline-none"
          />
          <button
            type="button"
            onClick={() => setCompactMode((value) => !value)}
            className="inline-flex items-center gap-1 rounded-md border border-zinc-700 px-3 py-1 text-xs text-zinc-300 transition hover:border-zinc-500"
            aria-label={compactMode ? 'Expand configuration history' : 'Minimize configuration history'}
          >
            {compactMode ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
            {compactMode ? 'Expand' : 'Minimize'}
          </button>
        </div>
      </div>

      <div ref={listRef} className="max-h-96 space-y-2 overflow-auto rounded-xl border border-zinc-800 bg-zinc-950/50 p-3">
        {itemsToRender.map((step) => {
          const isActive = step.globalStep - 1 === currentIndex
          const t1 = viewWindow(step.tapeSnapshots?.[0])
          const t2 = viewWindow(step.tapeSnapshots?.[1])
          const t3 = viewWindow(step.tapeSnapshots?.[2])
          const t4 = viewWindow(step.tapeSnapshots?.[3])

          return (
            <button
              key={`cfg-${step.globalStep}`}
              type="button"
              data-active={isActive ? 'true' : 'false'}
              onClick={() => onJump(step.globalStep - 1)}
              className={`w-full rounded-lg border p-2 text-left transition ${
                isActive ? 'border-blue-500 bg-blue-500/10' : 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700'
              }`}
            >
              <p className="font-mono text-xs text-zinc-300">
                {step.globalStep}: {step.nextState} | {t1} | {t2} | {t3} | {t4}
              </p>
            </button>
          )
        })}
      </div>

      {compactMode && filtered.length > itemsToRender.length && (
        <p className="mt-2 text-xs text-zinc-500">
          Compact mode: showing latest {itemsToRender.length} of {filtered.length} configurations.
        </p>
      )}
    </section>
  )
}
