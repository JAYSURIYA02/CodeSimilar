import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { Highlight, themes } from 'prism-react-renderer'
import { Play, ClipboardPaste, Trash2 } from 'lucide-react'
import { detectLanguage } from '../lib/detectLanguage'

const languageMap = {
  c: 'c',
  cpp: 'cpp',
  java: 'java',
  python: 'python',
  javascript: 'javascript',
}

const languageLabel = {
  c: 'C',
  cpp: 'C++',
  java: 'Java',
  python: 'Python',
  javascript: 'JavaScript',
}

const badgeToneClasses = {
  green: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200',
  red: 'border-red-500/40 bg-red-500/10 text-red-200',
  gray: 'border-zinc-600/60 bg-zinc-800/60 text-zinc-300',
}

function getLanguageLabel(key) {
  return languageLabel[key] || key
}

function getDetectionBadge(code, detection, selectedLanguage) {
  const length = (code || '').trim().length

  if (length === 0) {
    return {
      tone: 'gray',
      text: 'Detected: Waiting for input',
    }
  }

  if (length < 10) {
    return {
      tone: 'gray',
      text: 'Detected: Too short to detect',
    }
  }

  if (!detection) {
    return {
      tone: 'gray',
      text: 'Detected: Analyzing...',
    }
  }

  const base = `Detected: ${getLanguageLabel(detection.detected)}`

  if (detection.isAmbiguous || detection.confidence <= 35) {
    return {
      tone: 'gray',
      text: base,
    }
  }

  if (detection.detected !== selectedLanguage && detection.confidence > 50) {
    return {
      tone: 'red',
      text: base,
    }
  }

  return {
    tone: 'green',
    text: base,
  }
}

function EditorPane({ title, value, onChange, language, onPaste, onClear, matchedHints, detectionBadge }) {
  const lineCount = useMemo(() => (value.length > 0 ? value.split('\n').length : 1), [value])
  const charCount = value.length
  const highlightedValue = useDeferredValue(value)
  const highlightedRef = useRef(null)

  const handleEditorScroll = (event) => {
    if (!highlightedRef.current) {
      return
    }

    highlightedRef.current.scrollTop = event.currentTarget.scrollTop
    highlightedRef.current.scrollLeft = event.currentTarget.scrollLeft
  }

  const handleEditorKeyDown = (event) => {
    if (event.key !== 'Tab') {
      return
    }

    event.preventDefault()

    const textarea = event.currentTarget
    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const indent = '    '
    const nextValue = `${value.slice(0, start)}${indent}${value.slice(end)}`

    onChange(nextValue)

    requestAnimationFrame(() => {
      textarea.selectionStart = start + indent.length
      textarea.selectionEnd = start + indent.length
    })
  }

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-950/80 p-4 shadow-[0_0_0_1px_rgba(255,255,255,0.04)]">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-zinc-100">{title}</h3>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onPaste}
            className="inline-flex items-center gap-1 rounded-md border border-zinc-700 px-2 py-1 text-xs text-zinc-300 transition hover:border-zinc-500 hover:text-zinc-100"
          >
            <ClipboardPaste size={14} />
            Paste
          </button>
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 rounded-md border border-zinc-700 px-2 py-1 text-xs text-zinc-300 transition hover:border-red-500 hover:text-red-300"
          >
            <Trash2 size={14} />
            Clear
          </button>
        </div>
      </div>

      <div className="relative h-80 overflow-hidden rounded-xl border border-zinc-800 bg-[#0d1117]">
        <Highlight
          theme={themes.vsDark}
          code={highlightedValue || ' '}
          language={languageMap[language] || 'javascript'}
        >
          {({ className, style, tokens, getLineProps, getTokenProps }) => (
            <pre
              ref={highlightedRef}
              className={`${className} pointer-events-none absolute inset-0 overflow-hidden p-3 font-mono text-sm`}
              style={{ ...style, background: 'transparent', margin: 0 }}
            >
              {tokens.map((line, i) => {
                const lineProps = getLineProps({ line, key: i })
                return (
                  <div key={i} {...lineProps} className="min-h-5 leading-5">
                    <span className="mr-3 inline-block w-8 select-none text-right text-zinc-500">{i + 1}</span>
                    {line.map((token, key) => (
                      <span key={key} {...getTokenProps({ token, key })} />
                    ))}
                  </div>
                )
              })}
            </pre>
          )}
        </Highlight>

        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onScroll={handleEditorScroll}
          onKeyDown={handleEditorKeyDown}
          wrap="off"
          spellCheck={false}
          className="absolute inset-0 h-full w-full resize-none overflow-auto bg-transparent p-3 pl-[3.1rem] font-mono text-sm leading-5 text-transparent caret-zinc-100 outline-none"
        />
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-zinc-400">
        <span>{charCount} chars</span>
        <span>{lineCount} lines</span>
      </div>

      <div className="mt-2">
        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] ${badgeToneClasses[detectionBadge.tone] || badgeToneClasses.gray}`}
        >
          {detectionBadge.text}
        </span>
      </div>

      {matchedHints?.length > 0 && (
        <div className="mt-3 rounded-lg border border-emerald-800/70 bg-emerald-950/40 p-2 text-xs text-emerald-200">
          <p className="mb-1 font-medium text-emerald-300">Likely matching normalized tokens</p>
          <div className="flex flex-wrap gap-2">
            {matchedHints.slice(0, 12).map((hint) => (
              <span key={`${title}-${hint}`} className="decoration-emerald-400 underline decoration-2 underline-offset-4">
                {hint}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default function CodeInputPanel({
  codeA,
  codeB,
  setCodeA,
  setCodeB,
  language,
  setLanguage,
  onAnalyze,
  onRunAnyway,
  playbackLevel,
  setPlaybackLevel,
  matchedHints,
  validation,
}) {
  const languageSelectRef = useRef(null)
  const [detectedLangA, setDetectedLangA] = useState(null)
  const [detectedLangB, setDetectedLangB] = useState(null)
  const [suggestedLanguage, setSuggestedLanguage] = useState(null)

  useEffect(() => {
    const trimmed = codeA.trim()

    if (!trimmed || trimmed.length < 10) {
      setDetectedLangA(null)
      return undefined
    }

    const timer = setTimeout(() => {
      setDetectedLangA(detectLanguage(codeA))
    }, 500)

    return () => clearTimeout(timer)
  }, [codeA])

  useEffect(() => {
    const trimmed = codeB.trim()

    if (!trimmed || trimmed.length < 10) {
      setDetectedLangB(null)
      return undefined
    }

    const timer = setTimeout(() => {
      setDetectedLangB(detectLanguage(codeB))
    }, 500)

    return () => clearTimeout(timer)
  }, [codeB])

  useEffect(() => {
    if (
      codeA.trim().length > 30 &&
      detectedLangA &&
      detectedLangA.confidence > 60 &&
      detectedLangA.detected !== language
    ) {
      setSuggestedLanguage(detectedLangA.detected)
      return
    }

    setSuggestedLanguage(null)
  }, [codeA, detectedLangA, language])

  const badgeA = useMemo(
    () => getDetectionBadge(codeA, detectedLangA, language),
    [codeA, detectedLangA, language],
  )

  const badgeB = useMemo(
    () => getDetectionBadge(codeB, detectedLangB, language),
    [codeB, detectedLangB, language],
  )

  const handlePasteA = async () => {
    try {
      const text = await navigator.clipboard.readText()
      setCodeA(text)
    } catch {
      // Clipboard access can fail on non-secure contexts.
    }
  }

  const handlePasteB = async () => {
    try {
      const text = await navigator.clipboard.readText()
      setCodeB(text)
    } catch {
      // Clipboard access can fail on non-secure contexts.
    }
  }

  return (
    <section className="space-y-4 rounded-3xl border border-zinc-800 bg-[#111111] p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold text-zinc-100">Code Inputs</h2>

        <div className="flex items-center gap-2 text-sm">
          <label htmlFor="lang" className="text-zinc-300">
            Language
          </label>
          <select
            id="lang"
            ref={languageSelectRef}
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
            className="rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-zinc-100"
          >
            <option value="c">C</option>
            <option value="cpp">C++</option>
            <option value="java">Java</option>
            <option value="python">Python</option>
            <option value="javascript">JavaScript</option>
          </select>
        </div>
      </div>

      {suggestedLanguage && (
        <div className="mt-1 flex items-center gap-2 text-xs text-sky-300">
          <span>Detected {getLanguageLabel(suggestedLanguage)}. Switch language?</span>
          <button
            type="button"
            onClick={() => {
              setLanguage(suggestedLanguage)
              setSuggestedLanguage(null)
            }}
            className="rounded-full border border-sky-500/40 bg-sky-500/10 px-2.5 py-0.5 font-medium text-sky-200 transition hover:border-sky-400 hover:bg-sky-500/20"
          >
            Yes
          </button>
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-2">
        <EditorPane
          title="Original Code"
          value={codeA}
          onChange={setCodeA}
          language={language}
          onPaste={handlePasteA}
          onClear={() => setCodeA('')}
          detectionBadge={badgeA}
        />
        <EditorPane
          title="Submitted Code"
          value={codeB}
          onChange={setCodeB}
          language={language}
          onPaste={handlePasteB}
          onClear={() => setCodeB('')}
          matchedHints={matchedHints}
          detectionBadge={badgeB}
        />
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4">
        {validation?.errors?.length > 0 && (
          <div className="mb-3 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-[13px] text-red-300">
            {validation.errors.map((error) => (
              <p key={error}>✗ {error}</p>
            ))}
          </div>
        )}

        {validation?.warnings?.length > 0 && validation?.needsConfirmation && (
          <div className="mb-3 rounded-lg border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-[13px] text-amber-200">
            {validation.warnings.map((warning) => (
              <p key={warning}>⚠ {warning}</p>
            ))}
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => languageSelectRef.current?.focus()}
                className="rounded-md border border-zinc-600 bg-zinc-900/70 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-zinc-400"
              >
                Change Language
              </button>
              <button
                type="button"
                onClick={onRunAnyway}
                className="rounded-md border border-amber-300/40 bg-amber-300/10 px-3 py-1.5 text-xs font-medium text-amber-100 transition hover:border-amber-200"
              >
                Run Anyway
              </button>
            </div>
          </div>
        )}

        {validation?.info && !validation?.needsConfirmation && validation?.errors?.length === 0 && (
          <div className="mb-2 flex items-center gap-1.5 text-xs text-emerald-300">
            <span>✓</span>
            <span>{validation.info}</span>
          </div>
        )}

        <div className="grid gap-3 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <label htmlFor="playback-level" className="mb-1 block text-xs uppercase tracking-wide text-zinc-400">
              Playback Level
            </label>
            <input
              id="playback-level"
              type="range"
              min={1}
              max={20}
              step={1}
              value={playbackLevel}
              onChange={(event) => setPlaybackLevel(Number(event.target.value))}

              className="w-full accent-blue-500"
            />
            <p className="mt-1 text-xs text-zinc-400">
              Level {playbackLevel} (1 approx 60s, 20 approx 5s)
            </p>
          </div>

          <button
            type="button"
            onClick={onAnalyze}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-900/30 transition hover:translate-y-[-1px]"
          >
            <Play size={16} />
            Analyze with TM
          </button>
        </div>
      </div>
    </section>
  )
}
