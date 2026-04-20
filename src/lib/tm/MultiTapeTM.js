import { Tape } from './tape.js'

/**
 * MULTI-TAPE TURING MACHINE
 * Theory of Computation - Unit 5
 *
 * Concept implemented:
 * A k-tape deterministic Turing Machine where each transition simultaneously
 * reads one symbol from each tape, writes one symbol to each tape, and moves
 * each tape head independently.
 *
 * Formal definition used:
 * delta(q, a1, a2, ..., ak) = (q', b1, b2, ..., bk, D1, D2, ..., Dk)
 * where Di is in {L, R, S}.
 *
 * Mapping to this implementation:
 * 1. Current machine state is stored in this.currentState.
 * 2. A transition key is built as (state, currentSymbolsOnAllTapes).
 * 3. Matching transition writes b1..bk to the tapes.
 * 4. Head motions D1..Dk are applied.
 * 5. A complete instantaneous description is recorded after every step.
 */
export class MultiTapeTM {
  constructor({ numTapes, states, alphabet, transitions, start, accept, reject }) {
    this.numTapes = numTapes
    this.states = states || []
    this.alphabet = alphabet || []
    this.transitions = transitions instanceof Map ? transitions : new Map(Object.entries(transitions || {}))
    this.start = start
    this.accept = accept
    this.reject = reject

    this.tapes = Array.from({ length: numTapes }, () => new Tape(['B'], 'B'))
    this.currentState = start
    this.stepNumber = 0
    this.halted = false
  }

  static key(state, symbols) {
    return `${state}::${symbols.join('|')}`
  }

  loadTape(index, content) {
    if (index < 0 || index >= this.tapes.length) {
      throw new Error(`Tape index out of range: ${index}`)
    }
    this.tapes[index].reset(content)
  }

  getConfiguration() {
    return {
      state: this.currentState,
      tapeSnapshots: this.tapes.map((tape) => tape.getSnapshot()),
      stepNumber: this.stepNumber,
    }
  }

  _resolveTransition(state, symbols) {
    const direct = this.transitions.get(MultiTapeTM.key(state, symbols))
    if (direct) {
      return direct
    }

    const wildcardSymbols = [...symbols]
    for (let i = 0; i < wildcardSymbols.length; i += 1) {
      wildcardSymbols[i] = '*'
      const wildcard = this.transitions.get(MultiTapeTM.key(state, wildcardSymbols))
      if (wildcard) {
        return wildcard
      }
      wildcardSymbols[i] = symbols[i]
    }

    return null
  }

  step() {
    if (this.halted) {
      return {
        prevState: this.currentState,
        reads: this.tapes.map((tape) => tape.read()),
        nextState: this.currentState,
        writes: this.tapes.map(() => 'B'),
        moves: this.tapes.map(() => 'S'),
        tapeSnapshots: this.tapes.map((tape) => tape.getSnapshot()),
        halted: true,
        accepted: this.currentState === this.accept,
      }
    }

    const prevState = this.currentState
    const reads = this.tapes.map((tape) => tape.read())
    const transition = this._resolveTransition(prevState, reads)

    if (!transition) {
      this.currentState = this.reject
      this.halted = true
      this.stepNumber += 1

      return {
        prevState,
        reads,
        nextState: this.currentState,
        writes: this.tapes.map((tape) => tape.read()),
        moves: this.tapes.map(() => 'S'),
        tapeSnapshots: this.tapes.map((tape) => tape.getSnapshot()),
        halted: true,
        accepted: false,
      }
    }

    const writes = transition.writes || this.tapes.map((_, idx) => reads[idx])
    const moves = transition.moves || this.tapes.map(() => 'S')

    writes.forEach((symbol, index) => {
      this.tapes[index].write(symbol)
    })

    moves.forEach((move, index) => {
      if (move === 'L') {
        this.tapes[index].moveLeft()
      } else if (move === 'R') {
        this.tapes[index].moveRight()
      }
    })

    this.currentState = transition.nextState
    this.stepNumber += 1
    this.halted = this.currentState === this.accept || this.currentState === this.reject

    return {
      prevState,
      reads,
      nextState: this.currentState,
      writes,
      moves,
      tapeSnapshots: this.tapes.map((tape) => tape.getSnapshot()),
      halted: this.halted,
      accepted: this.currentState === this.accept,
    }
  }

  runToCompletion(maxSteps = 10000) {
    const history = []

    while (!this.halted && this.stepNumber < maxSteps) {
      history.push(this.step())
    }

    return history
  }
}
