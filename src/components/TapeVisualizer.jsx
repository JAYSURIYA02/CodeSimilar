import { motion } from 'framer-motion'

const TAPE_META = [
  { label: 'Tape 1 - Input: Original Code', color: '#3b82f6' },
  { label: 'Tape 2 - Input: Submitted Code', color: '#a855f7' },
  { label: 'Tape 3 - Working Memory: Normalization', color: '#f59e0b' },
  { label: 'Tape 4 - Output: Comparison Results', color: '#22c55e' },
]

const symbolText = (value, tapeIndex) => {
  if (value === undefined || value === null || value === '') {
    return 'B'
  }

  const maxLength = tapeIndex >= 2 ? 16 : 10

  if (typeof value === 'string') {
    return value.length > maxLength ? `${value.slice(0, maxLength)}...` : value
  }

  const serialized = JSON.stringify(value)
  return serialized.length > maxLength ? `${serialized.slice(0, maxLength)}...` : serialized
}

const windowFromSnapshot = (snapshot, tapeIndex, radius = 10) => {
  if (!snapshot) {
    return []
  }

  const start = snapshot.headPos - radius
  const end = snapshot.headPos + radius
  const cells = []

  for (let index = start; index <= end; index += 1) {
    const symbol = index < 0 || index >= snapshot.cells.length ? 'B' : snapshot.cells[index]
    cells.push({
      index,
      symbol: symbolText(symbol, tapeIndex),
      isHead: index === snapshot.headPos,
      fullSymbol: symbol,
    })
  }

  return cells
}

export default function TapeVisualizer({ currentStep, previousStep }) {
  if (!currentStep?.tapeSnapshots?.length) {
    return (
      <section className="rounded-3xl border border-zinc-800 bg-[#111111] p-5">
        <h3 className="mb-2 text-xl font-semibold text-zinc-100">4-Tape Visualizer</h3>
        <p className="text-sm text-zinc-400">Run analysis to view live tape configurations.</p>
      </section>
    )
  }

  return (
    <section className="rounded-3xl border border-zinc-800 bg-[#111111] p-5">
      <h3 className="mb-4 text-xl font-semibold text-zinc-100">4-Tape Turing Machine</h3>
      <div className="space-y-4">
        {currentStep.tapeSnapshots.map((snapshot, tapeIndex) => {
          const cells = windowFromSnapshot(snapshot, tapeIndex, 10)
          const prevSnapshot = previousStep?.tapeSnapshots?.[tapeIndex]

          return (
            <div key={`tape-${tapeIndex}`} className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-3">
              <div className="mb-2 flex items-center gap-2">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: TAPE_META[tapeIndex].color }}
                />
                <h4 className="text-sm font-medium text-zinc-200">{TAPE_META[tapeIndex].label}</h4>
              </div>

              <div className="overflow-x-auto pb-2">
                <div className="flex min-w-max gap-1">
                  {cells.map((cell) => {
                    const previousSymbol = prevSnapshot && cell.index >= 0 && cell.index < prevSnapshot.cells.length
                      ? symbolText(prevSnapshot.cells[cell.index], tapeIndex)
                      : 'B'
                    const changed = previousSymbol !== cell.symbol
                    const longSymbol = String(cell.symbol).length > 3 || tapeIndex >= 2

                    const tape4ResultTone = tapeIndex === 3
                      ? cell.symbol.startsWith('MATCH')
                        ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/50'
                        : cell.symbol.startsWith('MISMATCH')
                          ? 'bg-red-500/15 text-red-200 border-red-400/50'
                          : cell.symbol.startsWith('GAP')
                            ? 'bg-amber-500/15 text-amber-200 border-amber-400/50'
                            : ''
                      : ''

                    return (
                      <div key={`${tapeIndex}-${cell.index}`} className="relative pt-4">
                        {cell.isHead && (
                          <motion.div
                            layoutId={`head-${tapeIndex}`}
                            className="absolute left-1/2 top-0 h-0 w-0 -translate-x-1/2 border-l-[6px] border-r-[6px] border-t-[10px] border-l-transparent border-r-transparent"
                            style={{ borderTopColor: TAPE_META[tapeIndex].color }}
                            transition={{ type: 'spring', stiffness: 340, damping: 32 }}
                          />
                        )}

                        <motion.div
                          animate={changed ? { backgroundColor: ['#171717', '#f8fafc', '#171717'] } : { backgroundColor: '#171717' }}
                          transition={{ duration: 0.12 }}
                          title={typeof cell.fullSymbol === 'string' ? cell.fullSymbol : JSON.stringify(cell.fullSymbol)}
                          className={`flex h-10 items-center justify-center rounded-md border px-1 text-[10px] ${longSymbol ? 'min-w-[88px] max-w-[88px] text-[9px]' : 'w-10'} overflow-hidden text-ellipsis whitespace-nowrap ${cell.isHead ? 'border-zinc-100 text-zinc-50' : 'border-zinc-700 text-zinc-300'} ${tape4ResultTone}`}
                        >
                          {cell.symbol}
                        </motion.div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
