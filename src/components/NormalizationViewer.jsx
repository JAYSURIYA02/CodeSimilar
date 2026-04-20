import { motion, AnimatePresence } from 'framer-motion'

function NormalizedPills({ title, tokens }) {
  return (
    <div>
      <h4 className="mb-2 text-sm font-semibold text-zinc-200">{title}</h4>
      <div className="flex flex-wrap gap-2">
        {tokens.map((token, index) => (
          <span
            key={`${title}-${index}-${token.normalizedValue}`}
            className={`rounded-md border px-2 py-1 text-xs ${token.originalValue !== token.normalizedValue
              ? 'border-amber-500/60 bg-amber-500/20 text-amber-100'
              : 'border-zinc-700 bg-zinc-900 text-zinc-200'
            }`}
            title={`original: ${token.originalValue}`}
          >
            {token.normalizedValue}
          </span>
        ))}
      </div>
    </div>
  )
}

export default function NormalizationViewer({ normalizedA, normalizedB, mapA, mapB }) {
  if (!normalizedA || !normalizedB) {
    return null
  }

  const rows = [
    ...Object.entries(mapA || {}).map(([original, canonical]) => ({ source: 'Original', original, canonical })),
    ...Object.entries(mapB || {}).map(([original, canonical]) => ({ source: 'Submitted', original, canonical })),
  ]

  return (
    <section className="rounded-3xl border border-zinc-800 bg-[#111111] p-5">
      <h3 className="mb-4 text-xl font-semibold text-zinc-100">Normalization Phase</h3>
      <div className="grid gap-4 xl:grid-cols-[1fr_1fr_1fr]">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-3">
          <NormalizedPills title="Original token stream" tokens={normalizedA} />
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-3">
          <h4 className="mb-2 text-sm font-semibold text-zinc-200">Identifier mapping table</h4>
          <div className="overflow-hidden rounded-lg border border-zinc-800">
            <div className="grid grid-cols-3 bg-zinc-900 px-3 py-2 text-[11px] uppercase tracking-wide text-zinc-400">
              <span>Source</span>
              <span>Original</span>
              <span>Canonical</span>
            </div>
            <div className="max-h-64 overflow-auto">
              <AnimatePresence>
                {rows.map((row) => (
                  <motion.div
                    key={`${row.source}-${row.original}`}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="grid grid-cols-3 border-t border-zinc-800 px-3 py-2 text-xs text-zinc-200"
                  >
                    <span className="text-zinc-400">{row.source}</span>
                    <span>{row.original}</span>
                    <span className="font-semibold text-amber-300">{row.canonical}</span>
                  </motion.div>
                ))}
              </AnimatePresence>
              {rows.length === 0 && <p className="px-3 py-4 text-xs text-zinc-500">No identifiers mapped.</p>}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-3">
          <NormalizedPills title="Submitted token stream" tokens={normalizedB} />
        </div>
      </div>
    </section>
  )
}
