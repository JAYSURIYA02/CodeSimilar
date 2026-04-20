import { Tape } from './tape.js'

/**
 * PHASE 2: NORMALIZATION (Unit 5 - TM as Program Transformer)
 *
 * Theory concept:
 * This module simulates a TM rewriting token streams into canonical form so
 * alpha-renaming and literal abstraction become machine-computable operations.
 *
 * Formal definition used:
 * delta(q, a1, a2, a3, a4) = (q', b1, b2, b3, b4, D1, D2, D3, D4)
 *
 * Mapping to TM transitions:
 * 1. q_scan_token reads one token from tape 3.
 * 2. q_lookup_table checks whether an identifier has a canonical name.
 * 3. q_assign_canonical creates VAR_i or FUNC_i when unseen.
 * 4. q_write_normalized writes rewritten token back to tape 3.
 * 5. Every write and movement is stored as a full 4-tape step record.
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

const toTokenSymbol = (token) => `${token.type}:${token.value}`
const toNormalizedSymbol = (token) => `${token.type}:${token.normalizedValue}`

const isFunctionIdentifier = (tokens, index) => {
  const next = tokens[index + 1]
  const prev = tokens[index - 1]
  if (!next || next.value !== '(') {
    return false
  }
  if (!prev) {
    return true
  }
  if (prev.type === 'KEYWORD' && ['for', 'while', 'if', 'return'].includes(prev.value)) {
    return false
  }
  return true
}

export function normalize(tokens) {
  const filtered = tokens.filter((token) => token.type !== 'COMMENT' && token.type !== 'WHITESPACE')
  const tape3Before = filtered.map(toTokenSymbol)

  const tape1 = new Tape([BLANK], BLANK)
  const tape2 = new Tape([BLANK], BLANK)
  const tape3 = new Tape(tape3Before.length > 0 ? tape3Before : [BLANK], BLANK)
  const tape4 = new Tape([BLANK], BLANK)
  const tapes = [tape1, tape2, tape3, tape4]

  const tmSteps = []
  const normalizedTokens = []
  const identifierMap = {}
  let varCount = 0
  let funcCount = 0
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
      phase: 'normalize',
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

  filtered.forEach((token, index) => {
    recordStep({
      prevState: 'q_scan_token',
      nextState: token.type === 'IDENTIFIER' ? 'q_lookup_table' : 'q_write_normalized',
    })

    let normalizedValue = token.value

    if (token.type === 'IDENTIFIER') {
      const isFunction = isFunctionIdentifier(filtered, index)
      const mapKey = token.value
      if (identifierMap[mapKey]) {
        normalizedValue = identifierMap[mapKey]
        recordStep({
          prevState: 'q_lookup_table',
          nextState: 'q_found_in_table',
        })
      } else {
        normalizedValue = isFunction ? `FUNC_${funcCount}` : `VAR_${varCount}`
        if (isFunction) {
          funcCount += 1
        } else {
          varCount += 1
        }
        identifierMap[mapKey] = normalizedValue
        recordStep({
          prevState: 'q_lookup_table',
          nextState: 'q_assign_canonical',
        })
      }
    } else if (token.type === 'NUMBER') {
      normalizedValue = 'NUM'
    } else if (token.type === 'STRING') {
      normalizedValue = 'STR'
    }

    const normalizedToken = {
      type: token.type,
      normalizedValue,
      originalValue: token.value,
      position: token.position,
    }

    normalizedTokens.push(normalizedToken)

    recordStep({
      prevState: 'q_write_normalized',
      nextState: 'q_scan_token',
      writes: [null, null, toNormalizedSymbol(normalizedToken), null],
      writeMask: [false, false, true, false],
      moves: ['S', 'S', 'R', 'S'],
    })
  })

  recordStep({
    prevState: 'q_scan_token',
    nextState: 'q_done',
    halted: true,
    accepted: true,
  })

  return {
    normalizedTokens,
    identifierMap,
    tmSteps,
    tape3Before,
    tape3After: normalizedTokens.map(toNormalizedSymbol),
  }
}
