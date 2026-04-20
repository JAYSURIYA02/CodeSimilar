import { Check } from 'lucide-react'

const PHASES = [
  { key: 'tokenize', label: 'Tokenize', description: 'TM scans source characters and emits lexical tokens.' },
  { key: 'normalize', label: 'Normalize', description: 'TM canonicalizes identifiers and literals on working tape.' },
  { key: 'compare', label: 'Compare', description: 'TM compares normalized streams and writes MATCH/MISMATCH/GAP.' },
  { key: 'score', label: 'Score', description: 'TM computes integer similarity metrics and verdict category.' },
  { key: 'report', label: 'Report', description: 'Final plagiarism report and undecidability interpretation.' },
]

export default function PhaseTracker({ currentPhase, currentPhaseStep, currentPhaseTotal, totalSteps, completedPhases }) {
  const activeIndex = Math.max(PHASES.findIndex((phase) => phase.key === currentPhase), 0)
  const activeMeta = PHASES[activeIndex]

  return (
    <section className="sticky top-2 z-30 rounded-2xl border border-zinc-800 bg-[#111111]/95 p-4 backdrop-blur">
      <div className="grid gap-3 sm:grid-cols-5">
        {PHASES.map((phase, index) => {
          const isCompleted = completedPhases.includes(phase.key)
          const isActive = index === activeIndex

          return (
            <div key={phase.key} className="flex items-center gap-2 sm:block">
              <div className="flex items-center sm:justify-center">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold ${
                    isCompleted
                      ? 'border-emerald-400 bg-emerald-500 text-emerald-950'
                      : isActive
                        ? 'animate-pulse border-blue-400 bg-blue-500/30 text-blue-300'
                        : 'border-zinc-700 bg-zinc-900 text-zinc-500'
                  }`}
                >
                  {isCompleted ? <Check size={14} /> : index + 1}
                </div>

                {index < PHASES.length - 1 && (
                  <div className={`mx-2 hidden h-[2px] flex-1 sm:block ${index < activeIndex ? 'bg-emerald-500' : 'bg-zinc-700'}`} />
                )}
              </div>
              <p className={`text-xs ${isActive ? 'text-zinc-100' : 'text-zinc-400'} sm:mt-2 sm:text-center`}>{phase.label}</p>
            </div>
          )
        })}
      </div>

      <div className="mt-3 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3">
        <p className="text-sm text-zinc-100">{activeMeta.description}</p>
        <p className="mt-1 text-xs text-zinc-400">
          Step {currentPhaseStep} of ~{currentPhaseTotal} in {activeMeta.label} phase | Total {totalSteps} steps
        </p>
      </div>
    </section>
  )
}
