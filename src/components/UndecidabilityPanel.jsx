import { useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'

export default function UndecidabilityPanel({ proof }) {
  const [open, setOpen] = useState(true)

  if (!proof) {
    return null
  }

  return (
    <section className="rounded-3xl border border-zinc-800 bg-[#111111] p-5">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between gap-2 text-left"
      >
        <div>
          <h3 className="text-xl font-semibold text-zinc-100">Why Perfect Plagiarism Detection is Undecidable</h3>
          <p className="text-sm text-zinc-400">Unit 6 - Halting Problem Reduction</p>
        </div>
        <ChevronDown className={`transition ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="mt-4 space-y-3">
          {proof.proofSteps.map((step, index) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
              className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4"
            >
              <p className="text-xs uppercase tracking-wide text-zinc-400">Card {step.step}</p>
              <h4 className="mt-1 text-sm font-semibold text-zinc-100">{step.claim}</h4>
              <p className="mt-2 text-sm text-zinc-300">{step.explanation}</p>
              <p className="mt-2 rounded-md bg-zinc-900 px-2 py-1 font-mono text-xs text-amber-300">{step.formal}</p>
            </motion.div>
          ))}

          <div className="grid gap-3 xl:grid-cols-2">
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4">
              <p className="text-xs uppercase tracking-wide text-zinc-400">What Our TM Does</p>
              <p className="mt-1 text-sm text-zinc-200">{proof.whatOurTMDoes}</p>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4">
              <p className="text-xs uppercase tracking-wide text-zinc-400">What Is Undecidable</p>
              <p className="mt-1 text-sm text-zinc-200">{proof.whatIsUndecidable}</p>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4">
            <p className="text-xs uppercase tracking-wide text-zinc-400">Reduction Sketch</p>
            <p className="mt-1 text-sm text-zinc-200">{proof.reductionSketch}</p>
          </div>
        </div>
      )}
    </section>
  )
}
