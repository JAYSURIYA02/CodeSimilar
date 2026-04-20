const phaseColor = (step) => {
  const state = step?.nextState?.toLowerCase() || ''
  if (state.includes('accept')) {
    return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/60 shadow-[0_0_20px_rgba(34,197,94,0.35)]'
  }
  if (state.includes('reject')) {
    return 'bg-red-500/20 text-red-300 border-red-500/60 shadow-[0_0_20px_rgba(239,68,68,0.3)]'
  }
  if (step?.phase === 'tokenize') {
    return 'bg-blue-500/20 text-blue-300 border-blue-500/60'
  }
  if (step?.phase === 'normalize') {
    return 'bg-amber-500/20 text-amber-300 border-amber-500/60'
  }
  if (step?.phase === 'compare') {
    return 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/60'
  }
  return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/60'
}

const formatSymbol = (value) => (value === undefined ? 'B' : value)

export default function TMStatePanel({ currentStep, totalSteps }) {
  if (!currentStep) {
    return (
      <section className="rounded-3xl border border-zinc-800 bg-[#111111] p-5">
        <h3 className="mb-2 text-xl font-semibold text-zinc-100">Current TM State</h3>
        <p className="text-sm text-zinc-400">State information appears once playback starts.</p>
      </section>
    )
  }

  const reads = currentStep.reads || ['B', 'B', 'B', 'B']
  const writes = currentStep.writes || ['B', 'B', 'B', 'B']
  const moves = currentStep.moves || ['S', 'S', 'S', 'S']

  return (
    <section className="rounded-3xl border border-zinc-800 bg-[#111111] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xl font-semibold text-zinc-100">Current Configuration</h3>
        <span className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide ${phaseColor(currentStep)}`}>
          {currentStep.nextState}
        </span>
      </div>

      <div className="grid gap-3 text-sm md:grid-cols-2">
        <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-3 text-zinc-200">
          <p className="font-semibold text-zinc-100">Step</p>
          <p>{currentStep.globalStep} / {totalSteps}</p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-3 text-zinc-200">
          <p className="font-semibold text-zinc-100">Phase</p>
          <p className="capitalize">{currentStep.phase}</p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-3">
          <p className="mb-2 text-sm font-semibold text-zinc-200">Reading</p>
          <p className="font-mono text-xs text-zinc-300">Tape1: '{formatSymbol(reads[0])}'</p>
          <p className="font-mono text-xs text-zinc-300">Tape2: '{formatSymbol(reads[1])}'</p>
          <p className="font-mono text-xs text-zinc-300">Tape3: '{formatSymbol(reads[2])}'</p>
          <p className="font-mono text-xs text-zinc-300">Tape4: '{formatSymbol(reads[3])}'</p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-3">
          <p className="mb-2 text-sm font-semibold text-zinc-200">Transition</p>
          <p className="font-mono text-xs text-zinc-300">
            {currentStep.transition || `delta(${currentStep.prevState}, ${reads.join(', ')}) = (${currentStep.nextState}, ${writes.join(', ')}, ${moves.join(', ')})`}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-3">
          <p className="mb-2 text-sm font-semibold text-zinc-200">Writing / Moving</p>
          <p className="font-mono text-xs text-zinc-300">Write: [{writes.join(' | ')}]</p>
          <p className="font-mono text-xs text-zinc-300">Move: {moves.join('  ')}</p>
        </div>
      </div>
    </section>
  )
}
