import { Tape } from './tape.js'

/**
 * PHASE 3: COMPARISON (Unit 5 - Multi-input TM Synchronization)
 *
 * Theory concept:
 * Two normalized token streams are scanned in lock-step by a 4-tape TM. The
 * machine writes MATCH, MISMATCH, or GAP symbols to tape 4 as output.
 *
 * Formal definition used:
 * delta(q, a1, a2, a3, a4) = (q', b1, b2, b3, b4, D1, D2, D3, D4)
 *
 * Mapping to TM transitions:
 * 1. q_align aligns both heads on tape 1 and tape 2.
 * 2. q_compare checks current token symbols.
 * 3. q_write_match/q_write_mismatch/q_write_gap writes classification to tape 4.
 * 4. Heads advance and full snapshots are recorded per write step.
 */

const BLANK = 'B'

const asSymbol = (value) => {
  if (value === null || value === undefined || value === '') {
    return BLANK
  }
  if (typeof value === 'string') {
    return value
  }
  return JSON.stringify(value)
}

const tokenSymbol = (token) => {
  if (!token) {
    return BLANK
  }
  return `${token.type}:${token.normalizedValue}`
}

export function compare(normalizedA, normalizedB) {
  const tape1Content = normalizedA.map(tokenSymbol)
  const tape2Content = normalizedB.map(tokenSymbol)

  const tape1 = new Tape(tape1Content.length > 0 ? tape1Content : [BLANK], BLANK)
  const tape2 = new Tape(tape2Content.length > 0 ? tape2Content : [BLANK], BLANK)
  const tape3 = new Tape([BLANK], BLANK)
  const tape4 = new Tape([BLANK], BLANK)
  const tapes = [tape1, tape2, tape3, tape4]

  const comparisons = []
  const tmSteps = []
  let matchCount = 0
  let mismatchCount = 0
  let gapCount = 0
  let stepNumber = 0

  const recordStep = ({ prevState, nextState, writes = [null, null, null, null], writeMask = [false, false, false, false], moves = ['S', 'S', 'S', 'S'], halted = false, accepted = false }) => {
    const reads = tapes.map((tape) => asSymbol(tape.read()))
    const appliedWrites = reads.map((read, index) => {
      if (writeMask[index]) {
        const symbol = asSymbol(writes[index])
        tapes[index].write(symbol)
        return symbol
      }
      return read
    })

    moves.forEach((move, index) => {
      if (move === 'L') {
        tapes[index].moveLeft()
      } else if (move === 'R') {
        tapes[index].moveRight()
      }
    })

    stepNumber += 1

    tmSteps.push({
      phase: 'compare',
      stepNumber,
      prevState,
      reads,
      nextState,
      writes: appliedWrites,
      moves,
      transition: `delta(${prevState}, ${reads.join(', ')}) = (${nextState}, ${appliedWrites.join(', ')}, ${moves.join(', ')})`,
      tapeSnapshots: tapes.map((tape) => tape.getSnapshot()),
      halted,
      accepted,
    })
  }

  const maxLength = Math.max(normalizedA.length, normalizedB.length)
  for (let index = 0; index < maxLength; index += 1) {
    const tokenA = normalizedA[index] || null
    const tokenB = normalizedB[index] || null

    let result = 'MISMATCH'
    let nextState = 'q_write_mismatch'

    if (!tokenA || !tokenB) {
      result = 'GAP'
      nextState = 'q_write_gap'
      gapCount += 1
    } else if (tokenA.normalizedValue === tokenB.normalizedValue) {
      result = 'MATCH'
      nextState = 'q_write_match'
      matchCount += 1
    } else {
      mismatchCount += 1
    }

    comparisons.push({ tokenA, tokenB, result })

    recordStep({
      prevState: 'q_compare',
      nextState,
      writes: [null, null, null, result],
      writeMask: [false, false, false, true],
      moves: ['R', 'R', 'S', 'R'],
    })
  }

  recordStep({
    prevState: 'q_compare',
    nextState: 'q_done',
    halted: true,
    accepted: true,
  })

  return {
    comparisons,
    matchCount,
    mismatchCount,
    gapCount,
    tmSteps,
    tape1Content,
    tape2Content,
    tape4Content: comparisons.map((item) => item.result),
  }
}
