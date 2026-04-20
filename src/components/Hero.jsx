import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import ParticleBackground from './ParticleBackground'

const TYPEWRITER_LINES = [
  'Multi-Tape Turing Machine Simulation',
  'Tokenize → Normalize → Compare → Score',
  'Detecting Plagiarism with Formal Automata',
]

const TYPE_SPEED = 40
const DELETE_SPEED = 20
const PAUSE_MS = 2000

export default function Hero() {
  const [lineIndex, setLineIndex] = useState(0)
  const [charIndex, setCharIndex] = useState(0)
  const [isDeleting, setIsDeleting] = useState(false)
  const [pauseTicks, setPauseTicks] = useState(0)
  const [typewriterEnabled, setTypewriterEnabled] = useState(false)
  const [hideScrollCue, setHideScrollCue] = useState(false)

  const currentLine = TYPEWRITER_LINES[lineIndex]

  useEffect(() => {
    const starter = window.setTimeout(() => {
      setTypewriterEnabled(true)
    }, 400)

    return () => window.clearTimeout(starter)
  }, [])

  useEffect(() => {
    if (!typewriterEnabled) {
      return () => {}
    }

    const intervalMs = isDeleting ? DELETE_SPEED : TYPE_SPEED
    const pauseTargetTicks = Math.ceil(PAUSE_MS / TYPE_SPEED)

    const intervalId = window.setInterval(() => {
      if (pauseTicks > 0) {
        setPauseTicks((value) => Math.max(0, value - 1))
        return
      }

      if (!isDeleting) {
        if (charIndex < currentLine.length) {
          setCharIndex((value) => value + 1)
        } else {
          setPauseTicks(pauseTargetTicks)
          setIsDeleting(true)
        }
        return
      }

      if (charIndex > 0) {
        setCharIndex((value) => value - 1)
        return
      }

      setIsDeleting(false)
      setLineIndex((value) => (value + 1) % TYPEWRITER_LINES.length)
    }, intervalMs)

    return () => window.clearInterval(intervalId)
  }, [charIndex, currentLine, isDeleting, lineIndex, pauseTicks, typewriterEnabled])

  useEffect(() => {
    const onScroll = () => {
      setHideScrollCue(window.scrollY > 100)
    }

    onScroll()
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const tickerOne = useMemo(
    () =>
      'TOKENIZE · NORMALIZE · COMPARE · SCORE · TURING MACHINE · MULTI-TAPE · CHURCH\'S THESIS · UNIT 5 · UNIT 6 · DECIDABILITY · '
      .repeat(4),
    [],
  )

  const tickerTwo = useMemo(
    () =>
      "δ(q, a₁, a₂, a₃, a₄) → (q', b₁, b₂, b₃, b₄) · ACCEPT · REJECT · CONFIGURATION · TAPE HEAD · TRANSITION · HALTING PROBLEM · NTM · DTM · "
      .repeat(4),
    [],
  )

  const typedText = currentLine.slice(0, charIndex)

  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-transparent">
      <ParticleBackground />
      <div className="pointer-events-none absolute -left-[100px] -top-[100px] h-[600px] w-[600px] rounded-full blur-[40px]" style={{ background: 'radial-gradient(circle, rgba(14, 165, 233, 0.08) 0%, transparent 70%)' }} />
      <div className="pointer-events-none absolute -bottom-0 -right-[50px] h-[500px] w-[500px] rounded-full blur-[40px]" style={{ background: 'radial-gradient(circle, rgba(99, 102, 241, 0.08) 0%, transparent 70%)' }} />

      <div className="relative z-10 flex min-h-screen flex-col">
        <div className="h-[20vh]" />

        <div className="flex h-[50vh] flex-col items-center justify-center px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0 }}
            className="mb-4 flex items-center justify-center gap-3"
          >
            <span className="h-px w-10 bg-white/60" />
            <span className="text-[11px] tracking-[0.3em] text-white/80">THEORY OF COMPUTATION</span>
            <span className="h-px w-10 bg-white/60" />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="select-none text-[clamp(64px,10vw,120px)] font-extrabold leading-none tracking-[-0.03em]"
            style={{
              background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 55%, #e2e8f0 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            CodeSimilar
          </motion.h1>

          <div className="mt-6 min-h-[32px] text-[clamp(14px,2vw,20px)] text-white/75">
            <span className="font-mono">{typedText}</span>
            <span className="hero-cursor ml-1 font-mono text-white">▋</span>
          </div>

          <motion.button
            type="button"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.2 }}
            onClick={() => {
              const target = document.getElementById('code-inputs')
              if (target) {
                target.scrollIntoView({ behavior: 'smooth' })
              }
            }}
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-gradient-to-br from-sky-500 to-indigo-500 px-9 py-3.5 text-[15px] font-semibold tracking-[0.02em] text-white transition-all duration-200 hover:scale-[1.02] hover:opacity-90 hover:shadow-[0_0_30px_rgba(99,102,241,0.4)]"
          >
            <span>▶</span>
            <span>Analyze Code Now</span>
          </motion.button>
        </div>

        <div className="relative flex h-[30vh] flex-col items-center justify-end">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: hideScrollCue ? 0 : 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.5 }}
            className="mb-4 flex flex-col items-center"
          >
            <div className="relative h-9 w-6 rounded-[12px] border border-slate-400/40">
              <span className="hero-scroll-dot absolute left-1/2 top-1 h-1 w-1 -translate-x-1/2 rounded-full bg-white" />
            </div>
            <p className="mt-2 text-[10px] tracking-[0.2em] text-slate-400/50">SCROLL</p>
          </motion.div>

          <div className="w-full space-y-[2px]">
            <div className="relative h-8 overflow-hidden border-y border-slate-400/10">
              <div className="hero-track-left flex min-w-[200%] items-center whitespace-nowrap text-[11px] tracking-[0.15em] text-slate-400/40">
                <span className="px-3">{tickerOne}</span>
                <span className="px-3">{tickerOne}</span>
              </div>
            </div>

            <div className="relative h-8 overflow-hidden border-y border-slate-400/10">
              <div className="hero-track-right flex min-w-[200%] items-center whitespace-nowrap text-[11px] tracking-[0.15em] text-slate-400/40">
                <span className="px-3">{tickerTwo}</span>
                <span className="px-3">{tickerTwo}</span>
              </div>
            </div>
          </div>

          <div className="mt-2 h-px w-full bg-gradient-to-r from-transparent via-sky-400/30 to-transparent" />
        </div>
      </div>

      <style>{`
        @keyframes heroBlink {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0; }
        }

        @keyframes scrollLeft {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }

        @keyframes scrollRight {
          from { transform: translateX(-50%); }
          to { transform: translateX(0); }
        }

        @keyframes scrollDot {
          0% {
            transform: translate(-50%, 0);
            opacity: 1;
          }
          80% {
            transform: translate(-50%, 18px);
            opacity: 0;
          }
          100% {
            transform: translate(-50%, 0);
            opacity: 0;
          }
        }

        .hero-cursor {
          animation: heroBlink 500ms steps(1, end) infinite;
        }

        .hero-track-left {
          animation: scrollLeft 25s linear infinite;
        }

        .hero-track-right {
          animation: scrollRight 30s linear infinite;
        }

        .hero-scroll-dot {
          animation: scrollDot 1.5s ease-in-out infinite;
        }
      `}</style>
    </section>
  )
}
