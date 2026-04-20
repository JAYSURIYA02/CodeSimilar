import { useEffect, useMemo, useState } from 'react'

const TEMPLATE_TRANSITIONS = [
  {
    prevState: 'q_scan',
    reads: ['a', 'a', 'B', 'B'],
    nextState: 'q_scan',
    writes: ['a', 'a', 'token', 'B'],
    moves: ['R', 'R', 'R', 'S'],
  },
  {
    prevState: 'q_lookup_table',
    reads: ['B', 'B', 'IDENTIFIER:x', 'B'],
    nextState: 'q_assign_canonical',
    writes: ['B', 'B', 'IDENTIFIER:VAR_0', 'B'],
    moves: ['S', 'S', 'R', 'S'],
  },
  {
    prevState: 'q_compare',
    reads: ['IDENTIFIER:VAR_0', 'IDENTIFIER:VAR_0', 'B', 'B'],
    nextState: 'q_write_match',
    writes: ['IDENTIFIER:VAR_0', 'IDENTIFIER:VAR_0', 'B', 'MATCH'],
    moves: ['R', 'R', 'S', 'R'],
  },
  {
    prevState: 'q_count',
    reads: ['B', 'B', 'M:3|X:1|G:0', 'MATCH'],
    nextState: 'q_count',
    writes: ['B', 'B', 'M:4|X:1|G:0', 'MATCH'],
    moves: ['S', 'S', 'S', 'R'],
  },
]

const keyOf = (row) => `${row.prevState}|${row.reads.join(',')}|${row.nextState}|${row.writes.join(',')}|${row.moves.join(',')}`
const ROWS_PER_PAGE = 10

export default function TransitionTable({ steps, currentStep }) {
  const [showFiredOnly, setShowFiredOnly] = useState(true)
  const [page, setPage] = useState(1)

  const firedRows = useMemo(() => {
    const unique = new Map()
    ;(steps || []).forEach((step) => {
      const row = {
        prevState: step.prevState,
        reads: step.reads,
        nextState: step.nextState,
        writes: step.writes,
        moves: step.moves,
      }
      const key = keyOf(row)
      if (!unique.has(key)) {
        unique.set(key, row)
      }
    })
    return [...unique.values()]
  }, [steps])

  const rows = showFiredOnly
    ? firedRows
    : [...TEMPLATE_TRANSITIONS, ...firedRows.filter((row) => !TEMPLATE_TRANSITIONS.some((template) => keyOf(template) === keyOf(row)))]

  const totalPages = Math.max(1, Math.ceil(rows.length / ROWS_PER_PAGE))

  useEffect(() => {
    setPage(1)
  }, [showFiredOnly, steps])

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages)
    }
  }, [page, totalPages])

  const start = (page - 1) * ROWS_PER_PAGE
  const end = start + ROWS_PER_PAGE
  const rowsToRender = rows.slice(start, end)

  return (
    <section className="rounded-3xl border border-zinc-800 bg-[#111111] p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xl font-semibold text-zinc-100">Transition Function delta</h3>
        <button
          type="button"
          onClick={() => setShowFiredOnly((value) => !value)}
          className="rounded-md border border-zinc-700 px-3 py-1 text-xs text-zinc-300 transition hover:border-zinc-500"
        >
          {showFiredOnly ? 'Show all transitions' : 'Show fired transitions only'}
        </button>
      </div>

      <div className="overflow-auto rounded-xl border border-zinc-800">
        <table className="min-w-full border-collapse text-xs">
          <thead className="bg-zinc-900 text-zinc-400">
            <tr>
              <th className="px-2 py-2 text-left">State</th>
              <th className="px-2 py-2 text-left">Tape1</th>
              <th className="px-2 py-2 text-left">Tape2</th>
              <th className="px-2 py-2 text-left">Tape3</th>
              <th className="px-2 py-2 text-left">Tape4</th>
              <th className="px-2 py-2 text-left">Next</th>
              <th className="px-2 py-2 text-left">W1</th>
              <th className="px-2 py-2 text-left">W2</th>
              <th className="px-2 py-2 text-left">W3</th>
              <th className="px-2 py-2 text-left">W4</th>
              <th className="px-2 py-2 text-left">M1</th>
              <th className="px-2 py-2 text-left">M2</th>
              <th className="px-2 py-2 text-left">M3</th>
              <th className="px-2 py-2 text-left">M4</th>
            </tr>
          </thead>
          <tbody>
            {rowsToRender.map((row, index) => {
              const active = currentStep &&
                row.prevState === currentStep.prevState &&
                row.nextState === currentStep.nextState &&
                row.reads.join('|') === currentStep.reads.join('|')

              return (
                <tr
                  key={`${index}-${keyOf(row)}`}
                  className={`border-t border-zinc-800 text-zinc-300 ${active ? 'bg-blue-500/15' : 'bg-zinc-950/40'}`}
                >
                  <td className="px-2 py-2 font-mono">{row.prevState}</td>
                  <td className="px-2 py-2">{row.reads[0]}</td>
                  <td className="px-2 py-2">{row.reads[1]}</td>
                  <td className="px-2 py-2">{row.reads[2]}</td>
                  <td className="px-2 py-2">{row.reads[3]}</td>
                  <td className="px-2 py-2 font-mono">{row.nextState}</td>
                  <td className="px-2 py-2">{row.writes[0]}</td>
                  <td className="px-2 py-2">{row.writes[1]}</td>
                  <td className="px-2 py-2">{row.writes[2]}</td>
                  <td className="px-2 py-2">{row.writes[3]}</td>
                  <td className="px-2 py-2">{row.moves[0]}</td>
                  <td className="px-2 py-2">{row.moves[1]}</td>
                  <td className="px-2 py-2">{row.moves[2]}</td>
                  <td className="px-2 py-2">{row.moves[3]}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-2 flex items-center justify-between text-xs text-zinc-400">
        <p>
          Showing {rows.length === 0 ? 0 : start + 1}-{Math.min(end, rows.length)} of {rows.length}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((value) => Math.max(1, value - 1))}
            className="rounded-md border border-zinc-700 px-2 py-1 text-zinc-300 transition disabled:cursor-not-allowed disabled:opacity-40 hover:border-zinc-500"
          >
            Prev
          </button>
          <span className="min-w-[80px] text-center">Page {page} / {totalPages}</span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
            className="rounded-md border border-zinc-700 px-2 py-1 text-zinc-300 transition disabled:cursor-not-allowed disabled:opacity-40 hover:border-zinc-500"
          >
            Next
          </button>
        </div>
      </div>

      <p className="mt-3 font-mono text-xs text-zinc-400">
        delta(state, a1, a2, a3, a4) = (state', b1, b2, b3, b4, D1, D2, D3, D4)
      </p>
    </section>
  )
}
