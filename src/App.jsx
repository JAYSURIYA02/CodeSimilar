import { useEffect, useMemo, useState } from 'react'
import { RotateCcw, ChevronLeft, Play, Pause, ChevronRight, Square } from 'lucide-react'
import CodeInputPanel from './components/CodeInputPanel'
import Hero from './components/Hero'
import TapeVisualizer from './components/TapeVisualizer'
import TMStatePanel from './components/TMStatePanel'
import PhaseTracker from './components/PhaseTracker'
import TokenStream from './components/TokenStream'
import NormalizationViewer from './components/NormalizationViewer'
import ComparisonViewer from './components/ComparisonViewer'
import SimilarityReport from './components/SimilarityReport'
import TransitionTable from './components/TransitionTable'
import ConfigurationHistory from './components/ConfigurationHistory'
import { detectLanguage } from './lib/detectLanguage'
import { tokenize } from './lib/tm/tokenizer'
import { normalize } from './lib/tm/normalizer'
import { compare } from './lib/tm/comparator'
import { score } from './lib/tm/scorer'

const clampLevel = (value) => Math.max(1, Math.min(20, Number(value) || 10))

const durationFromLevel = (level) => {
  const clamped = clampLevel(level)
  const maxDuration = 60000
  const minDuration = 5000
  return Math.round(maxDuration - ((clamped - 1) * (maxDuration - minDuration)) / 19)
}

const RESULT_TABS = [
  { key: 'tokens', label: 'Tokens' },
  { key: 'normalization', label: 'Normalization' },
  { key: 'comparison', label: 'Comparison' },
  { key: 'score', label: 'Score Report' },
]

const INTERNAL_TABS = [
  { key: 'transitions', label: 'Transition Table' },
  { key: 'history', label: 'Configuration History' },
]

const phaseOrder = ['tokenize', 'normalize', 'compare', 'score', 'report']

const MIN_CODE_LENGTH = 10
const HIGH_CONFIDENCE_THRESHOLD = 50
const LANGUAGE_MISMATCH_BLOCK_THRESHOLD = 35

const clearAnalysisState = {
  analysis: null,
  steps: [],
  currentStepIndex: 0,
  playing: false,
}

function validateInputs(codeA, codeB, selectedLanguage) {
  const errors = []
  const warnings = []

  const trimmedA = (codeA || '').trim()
  const trimmedB = (codeB || '').trim()

  if (!trimmedA || !trimmedB) {
    errors.push('Please fill both code panels.')
    return { valid: false, errors, warnings }
  }

  if (trimmedA.length < MIN_CODE_LENGTH) {
    errors.push('Original Code is too short to analyze meaningfully.')
  }

  if (trimmedB.length < MIN_CODE_LENGTH) {
    errors.push('Submitted Code is too short to analyze meaningfully.')
  }

  if (errors.length > 0) {
    return { valid: false, errors, warnings }
  }

  const detectedA = detectLanguage(codeA)
  const detectedB = detectLanguage(codeB)

  if (
    detectedA.confidence >= LANGUAGE_MISMATCH_BLOCK_THRESHOLD &&
    detectedA.detected !== selectedLanguage
  ) {
    errors.push(
      `Original Code appears to be ${detectedA.detected.toUpperCase()} (${detectedA.confidence}% confidence), but selected language is ${selectedLanguage.toUpperCase()}. Change language before running analysis.`,
    )
  }

  if (
    detectedB.confidence >= LANGUAGE_MISMATCH_BLOCK_THRESHOLD &&
    detectedB.detected !== selectedLanguage
  ) {
    errors.push(
      `Submitted Code appears to be ${detectedB.detected.toUpperCase()} (${detectedB.confidence}% confidence), but selected language is ${selectedLanguage.toUpperCase()}. Change language before running analysis.`,
    )
  }

  if (
    detectedA.confidence > HIGH_CONFIDENCE_THRESHOLD &&
    detectedB.confidence > HIGH_CONFIDENCE_THRESHOLD &&
    detectedA.detected !== detectedB.detected
  ) {
    errors.push(
      `Original Code appears to be ${detectedA.detected.toUpperCase()} and Submitted Code appears to be ${detectedB.detected.toUpperCase()}. Cannot compare code written in different languages.`,
    )
  }

  const info =
    detectedA.confidence > HIGH_CONFIDENCE_THRESHOLD &&
    detectedB.confidence > HIGH_CONFIDENCE_THRESHOLD &&
    detectedA.detected === selectedLanguage &&
    detectedB.detected === selectedLanguage
      ? `Both inputs detected as ${selectedLanguage.toUpperCase()} (${Math.round((detectedA.confidence + detectedB.confidence) / 2)}% confidence).`
      : null

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    detectedA,
    detectedB,
    info,
  }
}

const swapTape1And2 = (step) => {
  const swap = (array) => {
    const copy = [...array]
    ;[copy[0], copy[1]] = [copy[1], copy[0]]
    return copy
  }

  const swappedSnapshots = [...step.tapeSnapshots]
  ;[swappedSnapshots[0], swappedSnapshots[1]] = [swappedSnapshots[1], swappedSnapshots[0]]

  return {
    ...step,
    reads: swap(step.reads),
    writes: swap(step.writes),
    moves: swap(step.moves),
    tapeSnapshots: swappedSnapshots,
  }
}

const attachGlobalStep = (steps) =>
  steps.map((step, index) => ({
    ...step,
    globalStep: index + 1,
  }))

function App() {
  const [language, setLanguage] = useState('java')
  const [codeA, setCodeA] = useState('')
  const [codeB, setCodeB] = useState('')
  const [playbackLevel, setPlaybackLevel] = useState(10)

  const [analysis, setAnalysis] = useState(null)
  const [steps, setSteps] = useState([])
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [resultTab, setResultTab] = useState('tokens')
  const [internalsTab, setInternalsTab] = useState('transitions')
  const [validation, setValidation] = useState(null)

  const runAnalysis = (
    sourceA = codeA,
    sourceB = codeB,
    selectedLanguage = language,
    selectedPlaybackLevel = playbackLevel,
  ) => {
    const tokenA = tokenize(sourceA, selectedLanguage)
    const tokenB = tokenize(sourceB, selectedLanguage)
    const normalizeA = normalize(tokenA.tokens)
    const normalizeB = normalize(tokenB.tokens)
    const comparison = compare(normalizeA.normalizedTokens, normalizeB.normalizedTokens)
    const scoreResult = score(comparison.comparisons, normalizeA.normalizedTokens, normalizeB.normalizedTokens)

    const mergedSteps = attachGlobalStep([
      ...tokenA.tmSteps,
      ...tokenB.tmSteps.map((step) => swapTape1And2(step)),
      ...normalizeA.tmSteps,
      ...normalizeB.tmSteps,
      ...comparison.tmSteps,
      ...scoreResult.tmSteps,
    ])

    const matchedHints = comparison.comparisons
      .filter((item) => item.result === 'MATCH' && item.tokenB)
      .map((item) => item.tokenB.normalizedValue)

    setAnalysis({
      tokenA,
      tokenB,
      normalizeA,
      normalizeB,
      comparison,
      scoreResult,
      matchedHints,
    })

    setSteps(mergedSteps)

    setCurrentStepIndex(0)
    setPlaying(selectedPlaybackLevel >= 1)
  }

  const resetAnalysis = () => {
    setAnalysis(clearAnalysisState.analysis)
    setSteps(clearAnalysisState.steps)
    setCurrentStepIndex(clearAnalysisState.currentStepIndex)
    setPlaying(clearAnalysisState.playing)
  }

  const handleAnalyze = (forceRun = false) => {
    const validationResult = validateInputs(codeA, codeB, language)

    if (!validationResult.valid) {
      setValidation({ ...validationResult, needsConfirmation: false })
      resetAnalysis()
      return
    }

    if (validationResult.warnings.length > 0 && !forceRun) {
      setValidation({ ...validationResult, needsConfirmation: true })
      return
    }

    setValidation({ ...validationResult, needsConfirmation: false })
    runAnalysis(codeA, codeB, language, playbackLevel)
  }

  useEffect(() => {
    setValidation(null)
  }, [codeA, codeB, language])

  useEffect(() => {
    if (!playing || !steps.length) {
      return undefined
    }

    const targetDuration = durationFromLevel(playbackLevel)
    const startIndex = currentStepIndex
    const lastIndex = Math.max(steps.length - 1, 0)
    const span = Math.max(lastIndex - startIndex, 0)
    const tickMs = 16

    if (span === 0) {
      setPlaying(false)
      return undefined
    }

    const startedAt = Date.now()

    const timer = setInterval(() => {
      const elapsed = Date.now() - startedAt
      const progress = Math.min(elapsed / targetDuration, 1)
      const next = Math.min(startIndex + Math.floor(span * progress), lastIndex)

      setCurrentStepIndex((prev) => (next > prev ? next : prev))

      if (progress >= 1) {
        setPlaying(false)
      }
    }, tickMs)

    return () => clearInterval(timer)
  }, [playing, playbackLevel, steps])

  const currentStep = steps[currentStepIndex] || null
  const previousStep = currentStepIndex > 0 ? steps[currentStepIndex - 1] : null

  const phaseCounts = useMemo(() => {
    const counts = { tokenize: 0, normalize: 0, compare: 0, score: 0 }
    steps.forEach((step) => {
      if (counts[step.phase] !== undefined) {
        counts[step.phase] += 1
      }
    })
    return counts
  }, [steps])

  const activePhase = useMemo(() => {
    if (!currentStep) {
      return 'report'
    }
    if (currentStepIndex >= steps.length - 1) {
      return 'report'
    }
    return currentStep.phase
  }, [currentStep, currentStepIndex, steps.length])

  const currentPhaseStep = useMemo(() => {
    if (!currentStep || activePhase === 'report') {
      return 1
    }
    return steps
      .slice(0, currentStepIndex + 1)
      .filter((step) => step.phase === activePhase).length
  }, [activePhase, currentStep, currentStepIndex, steps])

  const currentPhaseTotal = activePhase === 'report' ? 1 : phaseCounts[activePhase] || 1
  const completedPhases = phaseOrder
    .slice(0, Math.max(phaseOrder.indexOf(activePhase), 0))
    .filter((phase) => phase !== 'report')
  const overallScoreValue = analysis?.scoreResult?.overallScore ?? null
  const isTmExecutionComplete = steps.length > 0 && currentStepIndex >= steps.length - 1

  return (
    <div className="relative min-h-screen bg-[#0a0a0a]">
      <div className="relative z-10">
        <main className="min-h-screen text-zinc-100">
          <Hero />

          <div className="mx-auto w-full max-w-[1400px] px-4 py-8 md:px-6 lg:px-8">
            <section id="code-inputs" className="mt-6">
              <CodeInputPanel
                codeA={codeA}
                codeB={codeB}
                setCodeA={setCodeA}
                setCodeB={setCodeB}
                language={language}
                setLanguage={setLanguage}
                onAnalyze={() => handleAnalyze(false)}
                onRunAnyway={() => handleAnalyze(true)}
                playbackLevel={playbackLevel}
                setPlaybackLevel={setPlaybackLevel}
                matchedHints={analysis?.matchedHints || []}
                validation={validation}
              />
            </section>

            {analysis && (
              <>
                <section className="mt-6 rounded-2xl border border-zinc-800 bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 p-4 shadow-[0_12px_30px_rgba(0,0,0,0.35)]">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentStepIndex(0)
                        setPlaying(true)
                      }}
                      className="inline-flex items-center gap-2 rounded-xl border border-indigo-400/50 bg-indigo-500/20 px-3 py-2 text-sm font-semibold text-indigo-100 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:bg-indigo-500/30"
                    >
                      <RotateCcw size={16} />
                      Replay All
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setCurrentStepIndex((prev) => Math.max(prev - 1, 0))
                        setPlaying(false)
                      }}
                      disabled={currentStepIndex <= 0}
                      className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900/70 px-3 py-2 text-sm font-medium text-zinc-200 transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-500 hover:bg-zinc-800/80 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft size={16} />
                      Prev
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setCurrentStepIndex((prev) => (prev >= Math.max(steps.length - 1, 0) ? 0 : prev))
                        setPlaying(true)
                      }}
                      className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-500/20 px-3 py-2 text-sm font-semibold text-emerald-100 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-500/30"
                    >
                      <Play size={16} />
                      Run
                    </button>

                    <button
                      type="button"
                      onClick={() => setPlaying(false)}
                      disabled={!playing}
                      className="inline-flex items-center gap-2 rounded-xl border border-amber-400/50 bg-amber-500/20 px-3 py-2 text-sm font-semibold text-amber-100 transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-300 hover:bg-amber-500/30 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Pause size={16} />
                      Pause
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setCurrentStepIndex(0)
                        setPlaying(false)
                      }}
                      disabled={!playing && currentStepIndex <= 0}
                      className="inline-flex items-center gap-2 rounded-xl border border-rose-400/50 bg-rose-500/20 px-3 py-2 text-sm font-semibold text-rose-100 transition-all duration-200 hover:-translate-y-0.5 hover:border-rose-300 hover:bg-rose-500/30 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Square size={14} />
                      Stop
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setCurrentStepIndex((prev) => Math.min(prev + 1, Math.max(steps.length - 1, 0)))
                        setPlaying(false)
                      }}
                      disabled={currentStepIndex >= Math.max(steps.length - 1, 0)}
                      className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900/70 px-3 py-2 text-sm font-medium text-zinc-200 transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-500 hover:bg-zinc-800/80 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                      <ChevronRight size={16} />
                    </button>

                    <p className="ml-auto rounded-lg border border-zinc-700 bg-zinc-900/60 px-3 py-1.5 text-sm text-zinc-300">
                      Step {currentStepIndex + 1} / {Math.max(steps.length, 1)}
                    </p>
                  </div>
                </section>

                <section className="mt-4 space-y-4">
                  <PhaseTracker
                    currentPhase={activePhase}
                    currentPhaseStep={currentPhaseStep}
                    currentPhaseTotal={currentPhaseTotal}
                    totalSteps={steps.length}
                    completedPhases={completedPhases}
                  />

                  <TapeVisualizer currentStep={currentStep} previousStep={previousStep} />

                  <TMStatePanel currentStep={currentStep} totalSteps={steps.length} />
                </section>

                {isTmExecutionComplete ? (
                  <section className="mt-6 rounded-3xl border border-zinc-800 bg-[#111111] p-5">
                    <div className="mb-4 flex flex-wrap gap-2">
                      {RESULT_TABS.map((tab) => (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => setResultTab(tab.key)}
                          className={`rounded-md border px-3 py-1.5 text-sm transition ${
                            resultTab === tab.key
                              ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                              : 'border-zinc-700 text-zinc-300 hover:border-zinc-500'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    {resultTab === 'tokens' && (
                      <TokenStream tokensA={analysis.tokenA.tokens} tokensB={analysis.tokenB.tokens} />
                    )}
                    {resultTab === 'normalization' && (
                      <NormalizationViewer
                        normalizedA={analysis.normalizeA.normalizedTokens}
                        normalizedB={analysis.normalizeB.normalizedTokens}
                        mapA={analysis.normalizeA.identifierMap}
                        mapB={analysis.normalizeB.identifierMap}
                      />
                    )}
                    {resultTab === 'comparison' && (
                      <ComparisonViewer
                        comparisons={analysis.comparison.comparisons}
                        breakdown={analysis.scoreResult.breakdown}
                      />
                    )}
                    {resultTab === 'score' && (
                      <SimilarityReport
                        scoreResult={analysis.scoreResult}
                      />
                    )}
                  </section>
                ) : (
                  <section className="mt-6 rounded-3xl border border-zinc-800 bg-[#111111] p-5">
                    <p className="text-sm font-semibold text-zinc-200">Report Locked</p>
                    <p className="mt-1 text-sm text-zinc-400">
                      Complete all TM steps to unlock the report section.
                    </p>
                    <p className="mt-3 text-xs text-zinc-500">
                      Progress: Step {currentStepIndex + 1} of {Math.max(steps.length, 1)}
                    </p>
                  </section>
                )}

                {isTmExecutionComplete && resultTab === 'score' && typeof overallScoreValue === 'number' && (
                  <section className="mt-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                    <p className="text-xs uppercase tracking-wide text-emerald-200/90">Overall Score (Your Analysis)</p>
                    <p className="mt-1 text-3xl font-black text-emerald-300">
                      {overallScoreValue}%
                    </p>
                  </section>
                )}

                <section className="mt-6 rounded-3xl border border-zinc-800 bg-[#111111] p-5">
                  <div className="mb-4 flex flex-wrap gap-2">
                    {INTERNAL_TABS.map((tab) => (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setInternalsTab(tab.key)}
                        className={`rounded-md border px-3 py-1.5 text-sm transition ${
                          internalsTab === tab.key
                            ? 'border-blue-400 bg-blue-500/20 text-blue-200'
                            : 'border-zinc-700 text-zinc-300 hover:border-zinc-500'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {internalsTab === 'transitions' && <TransitionTable steps={steps} currentStep={currentStep} />}
                  {internalsTab === 'history' && (
                    <ConfigurationHistory
                      steps={steps}
                      currentIndex={currentStepIndex}
                      onJump={(index) => {
                        setCurrentStepIndex(index)
                        setPlaying(false)
                      }}
                    />
                  )}
                </section>
              </>
            )}

          </div>
        </main>
      </div>
    </div>
  )
}

export default App
