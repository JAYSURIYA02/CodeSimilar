import { CheckCircle2, XCircle, AlertCircle } from 'lucide-react'

const resultStyle = {
  MATCH: {
    row: 'bg-emerald-500/10 border-emerald-500/30',
    label: 'text-emerald-300',
    icon: CheckCircle2,
  },
  MISMATCH: {
    row: 'bg-red-500/10 border-red-500/30',
    label: 'text-red-300',
    icon: XCircle,
  },
  GAP: {
    row: 'bg-amber-500/10 border-amber-500/30',
    label: 'text-amber-300',
    icon: AlertCircle,
  },
}

export default function ComparisonViewer({ comparisons, breakdown }) {
  if (!comparisons) {
    return null
  }

  const matched = breakdown?.matched || 0
  const mismatched = breakdown?.mismatched || 0
  const gaps = breakdown?.gaps || 0
  const total = Math.max(breakdown?.total || 0, 1)
  const matchPercent = Math.round((matched / total) * 100)

  return (
    <section className="rounded-3xl border border-zinc-800 bg-[#111111] p-5">
      <h3 className="mb-4 text-xl font-semibold text-zinc-100">Comparison Viewer</h3>

      <div className="max-h-[26rem] overflow-auto rounded-xl border border-zinc-800">
        <div className="grid grid-cols-[1fr_1fr_auto] bg-zinc-900 px-3 py-2 text-xs uppercase tracking-wide text-zinc-400">
          <span>Original Normalized</span>
          <span>Submitted Normalized</span>
          <span>Result</span>
        </div>

        {comparisons.map((item, index) => {
          const style = resultStyle[item.result]
          const Icon = style.icon
          return (
            <div key={`cmp-${index}`} className={`grid grid-cols-[1fr_1fr_auto] items-center gap-2 border-t px-3 py-2 text-sm ${style.row}`}>
              <span className="font-mono text-zinc-200">{item.tokenA ? item.tokenA.normalizedValue : '-'}</span>
              <span className="font-mono text-zinc-200">{item.tokenB ? item.tokenB.normalizedValue : '-'}</span>
              <span className={`inline-flex items-center gap-1 text-xs font-semibold ${style.label}`}>
                <Icon size={14} />
                {item.result}
              </span>
            </div>
          )
        })}
      </div>

      <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3">
        <div className="h-3 overflow-hidden rounded-full bg-zinc-800">
          <div className="h-full rounded-full bg-emerald-500" style={{ width: `${matchPercent}%` }} />
        </div>
        <p className="mt-2 text-sm text-zinc-300">{matchPercent}% match</p>
        <p className="text-xs text-zinc-400">Matched: {matched} | Mismatched: {mismatched} | Gaps: {gaps}</p>
      </div>
    </section>
  )
}
