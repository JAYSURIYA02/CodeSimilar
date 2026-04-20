import { useEffect, useRef } from 'react'

const PARTICLE_COUNT = 360
const REPULSION_RADIUS = 120
const REPULSION_STRENGTH = 3.5
const SPRING_FORCE = 0.003
const RANDOM_DRIFT = 0.02
const DAMPING = 0.95
const MAX_VELOCITY = 8
const COLORS = ['#4fc3f7', '#38bdf8', '#67e8f9', '#818cf8']
const TWINKLE_INITIAL_DELAY_MIN = 120
const TWINKLE_INITIAL_DELAY_MAX = 450
const TWINKLE_DELAY_MIN = 120
const TWINKLE_DELAY_MAX = 700
const TWINKLE_DURATION_MIN = 220
const TWINKLE_DURATION_MAX = 420
const TWINKLE_OPACITY_BOOST = 1.2
const TWINKLE_SIZE_BOOST = 0.75

const randomBetween = (min, max) => Math.random() * (max - min) + min

const createParticles = (width, height) => {
  const cols = Math.max(1, Math.floor(width / 100))
  const rows = Math.max(1, Math.floor(height / 100))
  const spacingX = width / cols
  const spacingY = height / rows

  const positions = []
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      positions.push({
        x: (col + 0.5) * spacingX,
        y: (row + 0.5) * spacingY,
      })
    }
  }

  const shuffled = [...positions].sort(() => Math.random() - 0.5)
  const particles = []

  for (let index = 0; index < PARTICLE_COUNT; index += 1) {
    const base = shuffled[index] || {
      x: randomBetween(0, width),
      y: randomBetween(0, height),
    }

    const originX = Math.max(0, Math.min(width, base.x + randomBetween(-30, 30)))
    const originY = Math.max(0, Math.min(height, base.y + randomBetween(-30, 30)))

    particles.push({
      x: originX,
      y: originY,
      originX,
      originY,
      vx: 0,
      vy: 0,
      size: randomBetween(1.5, 3.5),
      opacity: randomBetween(0.3, 0.7),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    })
  }

  return particles
}

export default function ParticleBackground() {
  const canvasRef = useRef(null)
  const particlesRef = useRef([])
  const animationFrameRef = useRef(0)
  const mouseRef = useRef({ x: -9999, y: -9999 })
  const viewportRef = useRef({ width: 0, height: 0 })
  const activeTwinkleRef = useRef({
    activeIndex: -1,
    startAt: 0,
    duration: 0,
    nextAt: 0,
  })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      return () => {}
    }

    const ctx = canvas.getContext('2d')
    if (!ctx) {
      return () => {}
    }

    const setCanvasSize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect()
      const nextWidth = Math.max(1, Math.floor(rect?.width || window.innerWidth))
      const nextHeight = Math.max(1, Math.floor(rect?.height || window.innerHeight))
      const prevWidth = viewportRef.current.width || nextWidth
      const prevHeight = viewportRef.current.height || nextHeight

      canvas.width = nextWidth
      canvas.height = nextHeight

      const scaleX = prevWidth > 0 ? nextWidth / prevWidth : 1
      const scaleY = prevHeight > 0 ? nextHeight / prevHeight : 1

      if (particlesRef.current.length === 0) {
        particlesRef.current = createParticles(nextWidth, nextHeight)
      } else {
        particlesRef.current = particlesRef.current.map((particle) => {
          const originX = Math.max(0, Math.min(nextWidth, particle.originX * scaleX))
          const originY = Math.max(0, Math.min(nextHeight, particle.originY * scaleY))
          const x = Math.max(0, Math.min(nextWidth, particle.x * scaleX))
          const y = Math.max(0, Math.min(nextHeight, particle.y * scaleY))

          return {
            ...particle,
            x,
            y,
            originX,
            originY,
          }
        })

        if (particlesRef.current.length < PARTICLE_COUNT) {
          const needed = PARTICLE_COUNT - particlesRef.current.length
          const extras = createParticles(nextWidth, nextHeight).slice(0, needed)
          particlesRef.current = [...particlesRef.current, ...extras]
        }
      }

      viewportRef.current = { width: nextWidth, height: nextHeight }
    }

    const handleResize = () => {
      setCanvasSize()
    }

    const handleMouseMove = (event) => {
      const rect = canvas.getBoundingClientRect()
      const localX = event.clientX - rect.left
      const localY = event.clientY - rect.top
      const inside = localX >= 0 && localY >= 0 && localX <= rect.width && localY <= rect.height

      if (inside) {
        mouseRef.current.x = localX
        mouseRef.current.y = localY
      } else {
        mouseRef.current.x = -9999
        mouseRef.current.y = -9999
      }
    }

    const handleMouseEnter = (event) => {
      const rect = canvas.getBoundingClientRect()
      mouseRef.current.x = event.clientX - rect.left
      mouseRef.current.y = event.clientY - rect.top
    }

    const handleMouseLeave = () => {
      mouseRef.current.x = -9999
      mouseRef.current.y = -9999
    }

    const drawParticles = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const now = performance.now()
      const twinkle = activeTwinkleRef.current

      if (twinkle.nextAt === 0) {
        twinkle.nextAt = now + randomBetween(TWINKLE_INITIAL_DELAY_MIN, TWINKLE_INITIAL_DELAY_MAX)
      }

      if (twinkle.activeIndex === -1 && now >= twinkle.nextAt && particlesRef.current.length > 0) {
        twinkle.activeIndex = Math.floor(Math.random() * particlesRef.current.length)
        twinkle.startAt = now
        twinkle.duration = randomBetween(TWINKLE_DURATION_MIN, TWINKLE_DURATION_MAX)
      }

      if (twinkle.activeIndex !== -1 && now >= twinkle.startAt + twinkle.duration) {
        twinkle.activeIndex = -1
        twinkle.startAt = 0
        twinkle.duration = 0
        twinkle.nextAt = now + randomBetween(TWINKLE_DELAY_MIN, TWINKLE_DELAY_MAX)
      }

      const mouseX = mouseRef.current.x
      const mouseY = mouseRef.current.y

      for (let i = 0; i < particlesRef.current.length; i += 1) {
        const particle = particlesRef.current[i]

        const dxMouse = particle.x - mouseX
        const dyMouse = particle.y - mouseY
        const distance = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse)

        if (distance < REPULSION_RADIUS && distance > 0) {
          const force = (REPULSION_RADIUS - distance) / REPULSION_RADIUS
          const angle = Math.atan2(dyMouse, dxMouse)
          particle.vx += Math.cos(angle) * force * REPULSION_STRENGTH
          particle.vy += Math.sin(angle) * force * REPULSION_STRENGTH
        }

        particle.vx += (Math.random() - 0.5) * RANDOM_DRIFT
        particle.vy += (Math.random() - 0.5) * RANDOM_DRIFT

        const dxOrigin = particle.originX - particle.x
        const dyOrigin = particle.originY - particle.y
        particle.vx += dxOrigin * SPRING_FORCE
        particle.vy += dyOrigin * SPRING_FORCE

        particle.vx *= DAMPING
        particle.vy *= DAMPING

        particle.vx = Math.max(-MAX_VELOCITY, Math.min(MAX_VELOCITY, particle.vx))
        particle.vy = Math.max(-MAX_VELOCITY, Math.min(MAX_VELOCITY, particle.vy))

        particle.x += particle.vx
        particle.y += particle.vy

        let drawOpacity = particle.opacity
        let drawSize = particle.size
        if (i === twinkle.activeIndex && twinkle.duration > 0) {
          const progress = Math.max(0, Math.min(1, (now - twinkle.startAt) / twinkle.duration))
          const pulse = Math.sin(progress * Math.PI)
          drawOpacity = Math.min(1, particle.opacity + pulse * TWINKLE_OPACITY_BOOST)
          drawSize = particle.size + pulse * TWINKLE_SIZE_BOOST
        }

        const alphaHex = Math.round(drawOpacity * 255)
          .toString(16)
          .padStart(2, '0')

        ctx.beginPath()
        ctx.arc(particle.x, particle.y, drawSize, 0, Math.PI * 2)
        ctx.fillStyle = `${particle.color}${alphaHex}`
        ctx.fill()
      }

      animationFrameRef.current = window.requestAnimationFrame(drawParticles)
    }

    setCanvasSize()
    window.addEventListener('resize', handleResize)
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseenter', handleMouseEnter)
    window.addEventListener('mouseleave', handleMouseLeave)

    animationFrameRef.current = window.requestAnimationFrame(drawParticles)

    return () => {
      window.cancelAnimationFrame(animationFrameRef.current)
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseenter', handleMouseEnter)
      window.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          zIndex: 0,
          pointerEvents: 'none',
      }}
    />
  )
}
