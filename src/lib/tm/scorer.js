import { Tape } from './tape.js'

/**
 * PHASE 4: SCORING (Unit 5 - TM as Computer of Integer Functions)
 *
 * Theory concept:
 * A Turing Machine can compute integer-valued functions, not only language
 * recognition. This module models score computation from comparison tape output.
 *
 * Formal definition used:
 * score(w) = floor((matches / total) * 100), extended with structural metrics.
 *
 * Mapping to TM transitions:
 * 1. q_count scans tape 4 symbols MATCH/MISMATCH/GAP.
 * 2. Working counts are updated on tape 3.
 * 3. q_compute simulates arithmetic over accumulated counters.
 * 4. q_done halts with a final integer similarity verdict.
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

const clamp = (value, min = 0, max = 100) => Math.max(min, Math.min(max, value))

const lcsLength = (arrA, arrB) => {
  const rows = arrA.length + 1
  const cols = arrB.length + 1
  const dp = Array.from({ length: rows }, () => Array(cols).fill(0))

  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      if (arrA[i - 1] === arrB[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1])
      }
    }
  }

  return dp[arrA.length][arrB.length]
}

const distributionSimilarity = (tokensA, tokensB) => {
  const types = ['KEYWORD', 'IDENTIFIER', 'NUMBER', 'STRING', 'OPERATOR', 'DELIMITER']
  const countA = Object.fromEntries(types.map((type) => [type, 0]))
  const countB = Object.fromEntries(types.map((type) => [type, 0]))

  tokensA.forEach((token) => {
    if (countA[token.type] !== undefined) {
      countA[token.type] += 1
    }
  })

  tokensB.forEach((token) => {
    if (countB[token.type] !== undefined) {
      countB[token.type] += 1
    }
  })

  const totalA = Math.max(tokensA.length, 1)
  const totalB = Math.max(tokensB.length, 1)

  let diff = 0
  types.forEach((type) => {
    const pA = countA[type] / totalA
    const pB = countB[type] / totalB
    diff += Math.abs(pA - pB)
  })

  return clamp(Math.round((1 - diff / 2) * 100))
}

const verdictFromScore = (scoreValue) => {
  if (scoreValue >= 95) {
    return { verdict: 'IDENTICAL', verdictColor: '#22c55e' }
  }
  if (scoreValue >= 75) {
    return { verdict: 'HIGH_SIMILARITY', verdictColor: '#f97316' }
  }
  if (scoreValue >= 45) {
    return { verdict: 'MODERATE', verdictColor: '#f59e0b' }
  }
  if (scoreValue >= 15) {
    return { verdict: 'LOW_SIMILARITY', verdictColor: '#38bdf8' }
  }
  return { verdict: 'DIFFERENT', verdictColor: '#94a3b8' }
}

const countKeyword = (tokens, keyword) =>
  tokens.filter((token) => token.type === 'KEYWORD' && token.normalizedValue === keyword).length

const identifierOriginalMatchRatio = (comparisons) => {
  const identifierMatches = comparisons.filter(
    (item) =>
      item.result === 'MATCH' &&
      item.tokenA?.type === 'IDENTIFIER' &&
      item.tokenB?.type === 'IDENTIFIER',
  )

  if (identifierMatches.length === 0) {
    return 1
  }

  const exactOriginalMatches = identifierMatches.filter(
    (item) => item.tokenA.originalValue === item.tokenB.originalValue,
  ).length

  return exactOriginalMatches / identifierMatches.length
}

export function score(comparisons, tokensA, tokensB) {
  const comparisonSymbols = comparisons.map((item) => item.result)

  const tape1 = new Tape([BLANK], BLANK)
  const tape2 = new Tape([BLANK], BLANK)
  const tape3 = new Tape(['M:0|X:0|G:0'], BLANK)
  const tape4 = new Tape(comparisonSymbols.length > 0 ? comparisonSymbols : [BLANK], BLANK)
  const tapes = [tape1, tape2, tape3, tape4]

  const tmSteps = []
  let stepNumber = 0
  let matched = 0
  let mismatched = 0
  let gaps = 0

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
      phase: 'score',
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

  comparisons.forEach((comparison) => {
    if (comparison.result === 'MATCH') {
      matched += 1
    } else if (comparison.result === 'MISMATCH') {
      mismatched += 1
    } else {
      gaps += 1
    }

    recordStep({
      prevState: 'q_count',
      nextState: 'q_count',
      writes: [null, null, `M:${matched}|X:${mismatched}|G:${gaps}`, null],
      writeMask: [false, false, true, false],
      moves: ['S', 'S', 'S', 'R'],
    })
  })

  const total = Math.max(comparisons.length, 1)
  const tokenSimilarity = clamp(Math.round((matched / total) * 100))

  const operatorA = tokensA.filter((token) => token.type === 'OPERATOR').map((token) => token.normalizedValue)
  const operatorB = tokensB.filter((token) => token.type === 'OPERATOR').map((token) => token.normalizedValue)
  const keywordA = tokensA.filter((token) => token.type === 'KEYWORD').map((token) => token.normalizedValue)
  const keywordB = tokensB.filter((token) => token.type === 'KEYWORD').map((token) => token.normalizedValue)

  const lcsOperators = lcsLength(operatorA, operatorB)
  const lcsKeywords = lcsLength(keywordA, keywordB)
  const fullA = tokensA.map((token) => `${token.type}:${token.normalizedValue}`)
  const fullB = tokensB.map((token) => `${token.type}:${token.normalizedValue}`)
  const lcsAll = lcsLength(fullA, fullB)

  const structuralSimilarity = operatorA.length === 0 && operatorB.length === 0
    ? 100
    : clamp(Math.round((2 * lcsOperators) / Math.max(operatorA.length + operatorB.length, 1) * 100))

  const controlFlowSimilarity = keywordA.length === 0 && keywordB.length === 0
    ? 100
    : clamp(Math.round((2 * lcsKeywords) / Math.max(keywordA.length + keywordB.length, 1) * 100))

  const typeDistributionSimilarity = distributionSimilarity(tokensA, tokensB)
  const lcsCoverage = clamp(Math.round((2 * lcsAll) / Math.max(fullA.length + fullB.length, 1) * 100))

  const mismatchRatio = (mismatched + gaps) / total
  const baseSimilarity =
    lcsCoverage * 0.55 +
    structuralSimilarity * 0.25 +
    controlFlowSimilarity * 0.2

  const mismatchPenalty = mismatchRatio * 35

  const forCountA = countKeyword(tokensA, 'for')
  const forCountB = countKeyword(tokensB, 'for')
  const whileCountA = countKeyword(tokensA, 'while')
  const whileCountB = countKeyword(tokensB, 'while')

  const loopRefactorBoost =
    lcsCoverage >= 65 &&
    structuralSimilarity >= 60 &&
    Math.abs(forCountA - forCountB) > 0 &&
    Math.abs(whileCountA - whileCountB) > 0
      ? 28
      : 0

  const identifierMatchRatio = identifierOriginalMatchRatio(comparisons)
  const renamePenalty = (1 - identifierMatchRatio) * 8

  const overallScore = clamp(
    Math.round(baseSimilarity - mismatchPenalty + loopRefactorBoost - renamePenalty),
  )

  const verdictInfo = verdictFromScore(overallScore)

  recordStep({
    prevState: 'q_compute',
    nextState: 'q_done',
    writes: [null, null, `SCORE:${overallScore}`, null],
    writeMask: [false, false, true, false],
    halted: true,
    accepted: overallScore >= 70,
  })

  return {
    overallScore,
    tokenSimilarity,
    structuralSimilarity,
    controlFlowSimilarity,
    lcsLength: lcsAll,
    verdict: verdictInfo.verdict,
    verdictColor: verdictInfo.verdictColor,
    tmSteps,
    breakdown: {
      matched,
      mismatched,
      gaps,
      total: comparisons.length,
    },
    typeDistributionSimilarity,
    lcsCoverage,
  }
}
