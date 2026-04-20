import { motion } from 'framer-motion'
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  BarChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Bar,
  Cell,
  LabelList,
} from 'recharts'

const verdictMessage = {
  IDENTICAL: 'Likely direct copy',
  HIGH_SIMILARITY: 'Likely plagiarism',
  MODERATE: 'Significant overlap',
  LOW_SIMILARITY: 'Minor overlap detected',
  DIFFERENT: 'No significant overlap',
}

const verdictIcon = {
  IDENTICAL: 'OK',
  HIGH_SIMILARITY: 'WARN',
  MODERATE: 'MID',
  LOW_SIMILARITY: 'LOW',
  DIFFERENT: 'DIFF',
}

const clamp01 = (value) => Math.max(0, Math.min(1, value))

export default function SimilarityReport({ scoreResult = null }) {
  if (!scoreResult) {
    return (
      <section className="space-y-4 rounded-3xl border border-zinc-800 bg-[#111111] p-5">
        <div className="py-5 text-center text-[13px] text-slate-400/40">
          Paste code in the editor panels above and click "Analyze with TM" to see your analysis here.
        </div>
      </section>
    )
  }

  const radarData = [
    { metric: 'Token', value: scoreResult.tokenSimilarity },
    { metric: 'Structural', value: scoreResult.structuralSimilarity },
    { metric: 'Control Flow', value: scoreResult.controlFlowSimilarity },
    { metric: 'LCS', value: scoreResult.lcsCoverage || 0 },
  ]

  const tokenRatio = clamp01((scoreResult.tokenSimilarity || 0) / 100)
  const structuralRatio = clamp01((scoreResult.structuralSimilarity || 0) / 100)
  const controlRatio = clamp01((scoreResult.controlFlowSimilarity || 0) / 100)
  const lcsRatio = clamp01((scoreResult.lcsCoverage || 0) / 100)

  const directCopyRaw =
    tokenRatio * 0.35 + structuralRatio * 0.3 + controlRatio * 0.2 + lcsRatio * 0.15
  const variableRenamedRaw =
    structuralRatio * 0.35 + controlRatio * 0.25 + lcsRatio * 0.2 + (1 - Math.abs(tokenRatio - structuralRatio)) * 0.2
  const loopRefactoredRaw =
    structuralRatio * 0.25 + tokenRatio * 0.2 + (1 - controlRatio) * 0.4 + lcsRatio * 0.15
  const statementsReorderedRaw =
    structuralRatio * 0.25 + tokenRatio * 0.2 + controlRatio * 0.15 + (1 - lcsRatio) * 0.4

  const rawPatterns = [
    { key: 'Direct Copy', raw: clamp01(directCopyRaw), fill: '#22c55e' },
    { key: 'Variable Renamed', raw: clamp01(variableRenamedRaw), fill: '#38bdf8' },
    { key: 'Loop Refactored', raw: clamp01(loopRefactoredRaw), fill: '#f59e0b' },
    { key: 'Statements Reordered', raw: clamp01(statementsReorderedRaw), fill: '#f97316' },
  ]

  const rawTotal = rawPatterns.reduce((sum, item) => sum + item.raw, 0)
  const safeTotal = rawTotal > 0 ? rawTotal : rawPatterns.length

  const patternBars = rawPatterns.map((item) => ({
    key: item.key,
    value: Number((((item.raw || 1) / safeTotal) * scoreResult.overallScore).toFixed(1)),
    fill: item.fill,
  }))

  const distributedTotal = patternBars.reduce((sum, item) => sum + item.value, 0)
  const roundingDelta = Number((scoreResult.overallScore - distributedTotal).toFixed(1))

  if (roundingDelta !== 0) {
    const highestIndex = patternBars.reduce(
      (best, item, index) => (item.value > patternBars[best].value ? index : best),
      0,
    )
    patternBars[highestIndex].value = Number((patternBars[highestIndex].value + roundingDelta).toFixed(1))
  }

  const findings = [
    scoreResult.tokenSimilarity > 85
      ? 'All identifiers map strongly after normalization.'
      : 'Identifier mapping diverges across inputs.',
    scoreResult.controlFlowSimilarity > 80
      ? 'Control-flow keywords are highly aligned.'
      : 'Control-flow structure differs noticeably.',
    scoreResult.structuralSimilarity > 80
      ? 'Operator sequence remains very similar.'
      : 'Operator sequence changed significantly.',
    scoreResult.lcsCoverage > 0
      ? `LCS coverage is ${scoreResult.lcsCoverage}%.`
      : 'No meaningful common subsequence found.',
  ]

  return (
    <section className="space-y-4 rounded-3xl border border-zinc-800 bg-[#111111] p-5">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-zinc-700 bg-zinc-950/70 p-5"
      >
        <p className="mb-3 text-[11px] uppercase tracking-[0.1em] text-slate-400/50">Your Analysis</p>
        <p className="text-xs uppercase tracking-wide text-zinc-400">Verdict</p>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <span
            className="rounded-md border px-2 py-1 text-xs font-semibold"
            style={{ borderColor: scoreResult.verdictColor, color: scoreResult.verdictColor }}
          >
            {verdictIcon[scoreResult.verdict]}
          </span>
          <h3 className="text-2xl font-bold text-zinc-100">{scoreResult.verdict.replace(/_/g, ' ')}</h3>
          <span className="text-3xl font-black" style={{ color: scoreResult.verdictColor }}>
            {scoreResult.overallScore}%
          </span>
        </div>
        <p className="mt-1 text-sm text-zinc-300">{verdictMessage[scoreResult.verdict]}</p>
      </motion.div>

      <div className="grid gap-4 xl:grid-cols-2">
        <div className="h-72 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-3">
          <p className="mb-2 text-sm font-semibold text-zinc-200">Score Breakdown Radar</p>
          <ResponsiveContainer width="100%" height="90%">
            <RadarChart data={radarData}>
              <PolarGrid stroke="#3f3f46" />
              <PolarAngleAxis dataKey="metric" stroke="#a1a1aa" />
              <Radar
                name="Similarity"
                dataKey="value"
                stroke="#38bdf8"
                fill="#0ea5e9"
                fillOpacity={0.35}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="h-72 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-3">
          <p className="mb-2 text-sm font-semibold text-zinc-200">Pattern Contribution (Aligned to Overall Score)</p>
          <ResponsiveContainer width="100%" height="90%">
            <BarChart data={patternBars}>
              <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
              <XAxis dataKey="key" stroke="#e5e7eb" tick={{ fill: '#d4d4d8', fontSize: 11 }} />
              <YAxis stroke="#e5e7eb" tick={{ fill: '#d4d4d8', fontSize: 11 }} domain={[0, 100]} />
              <Tooltip
                formatter={(value) => [`${value}%`, 'Contribution']}
                cursor={{ fill: 'rgba(255,255,255,0.06)' }}
                contentStyle={{
                  backgroundColor: '#09090b',
                  borderColor: '#52525b',
                  borderRadius: 10,
                  color: '#f4f4f5',
                }}
                labelStyle={{ color: '#fafafa', fontWeight: 700 }}
                itemStyle={{ color: '#f4f4f5' }}
              />
              <Bar dataKey="value" minPointSize={8} barSize={40}>
                {patternBars.map((entry) => (
                  <Cell key={entry.key} fill={entry.fill} />
                ))}
                <LabelList
                  dataKey="value"
                  position="top"
                  formatter={(value) => `${value}%`}
                  style={{ fill: '#fafafa', fontSize: 11, fontWeight: 600 }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4">
        <h4 className="text-sm font-semibold text-zinc-200">Key Findings</h4>
        <ul className="mt-2 space-y-1 text-sm text-zinc-300">
          {findings.map((finding) => (
            <li key={finding}>- {finding}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
