import { Tape } from './tape.js'

/**
 * PHASE 1: TOKENIZATION (Unit 5 - Multi-tape TM Simulation)
 *
 * Theory concept:
 * This module simulates lexical analysis as a multi-tape Turing Machine where
 * tape 1 stores raw source characters and tape 3 stores emitted tokens.
 *
 * Formal model used:
 * delta(q, a1, a2, a3, a4) = (q', b1, b2, b3, b4, D1, D2, D3, D4)
 *
 * Mapping to TM transitions:
 * 1. q_scan reads the next character on tape 1.
 * 2. q_ident/q_number/q_string/q_comment consume structured lexemes.
 * 3. q_emit writes token symbols to tape 3.
 * 4. Every write to any tape is recorded as a full 4-tape step snapshot.
 */

const KEYWORDS = {
  c: new Set([
    'auto', 'break', 'case', 'char', 'const', 'continue',
    'default', 'do', 'double', 'else', 'enum', 'extern',
    'float', 'for', 'goto', 'if', 'inline', 'int', 'long',
    'register', 'restrict', 'return', 'short', 'signed',
    'sizeof', 'static', 'struct', 'switch', 'typedef',
    'union', 'unsigned', 'void', 'volatile', 'while',
  ]),
  cpp: new Set([
    'auto', 'bool', 'break', 'case', 'catch', 'char', 'class',
    'const', 'continue', 'default', 'delete', 'do', 'double',
    'else', 'enum', 'explicit', 'extern', 'false', 'float',
    'for', 'friend', 'goto', 'if', 'inline', 'int', 'long',
    'namespace', 'new', 'operator', 'private', 'protected',
    'public', 'return', 'short', 'signed', 'sizeof', 'static',
    'struct', 'switch', 'template', 'this', 'throw', 'true',
    'try', 'typedef', 'typename', 'union', 'unsigned',
    'virtual', 'void', 'volatile', 'while',
  ]),
  java: new Set([
    'abstract', 'assert', 'boolean', 'break', 'byte', 'case',
    'catch', 'char', 'class', 'const', 'continue', 'default',
    'do', 'double', 'else', 'enum', 'extends', 'final',
    'finally', 'float', 'for', 'goto', 'if', 'implements',
    'import', 'instanceof', 'int', 'interface', 'long',
    'native', 'new', 'package', 'private', 'protected',
    'public', 'return', 'short', 'static', 'strictfp',
    'super', 'switch', 'synchronized', 'this', 'throw',
    'throws', 'transient', 'try', 'void', 'volatile', 'while',
  ]),
  python: new Set([
    'and', 'as', 'assert', 'async', 'await', 'break', 'class',
    'continue', 'def', 'del', 'elif', 'else', 'except',
    'finally', 'for', 'from', 'global', 'if', 'import', 'in',
    'is', 'lambda', 'nonlocal', 'not', 'or', 'pass', 'raise',
    'return', 'try', 'while', 'with', 'yield', 'True', 'False',
    'None',
  ]),
  javascript: new Set([
    'await', 'break', 'case', 'catch', 'class', 'const',
    'continue', 'debugger', 'default', 'delete', 'do', 'else',
    'export', 'extends', 'finally', 'for', 'function', 'if',
    'import', 'in', 'instanceof', 'let', 'new', 'of', 'return',
    'static', 'super', 'switch', 'this', 'throw', 'try',
    'typeof', 'var', 'void', 'while', 'with', 'yield',
    'async', 'from', 'true', 'false', 'null', 'undefined',
  ]),
}

const DELIMITERS = new Set(['(', ')', '{', '}', '[', ']', ';', ',', '.'])

const OPERATORS = ['===', '!==', '==', '!=', '>=', '<=', '++', '--', '+=', '-=', '*=', '/=', '&&', '||', '=', '+', '-', '*', '/', '%', '>', '<', '!', '&', '|']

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

const tokenToTapeSymbol = (token) => `${token.type}:${token.value}`

const isIdentifierStart = (char) => /[A-Za-z_]/.test(char)
const isIdentifierPart = (char) => /[A-Za-z0-9_]/.test(char)
const isDigit = (char) => /[0-9]/.test(char)

export function tokenize(sourceCode, language = 'java') {
  const keywordSet = KEYWORDS[language] || KEYWORDS.java
  const inputChars = [...sourceCode]
  const tape1 = new Tape(inputChars.length > 0 ? inputChars : [BLANK], BLANK)
  const tape2 = new Tape([BLANK], BLANK)
  const tape3 = new Tape([BLANK], BLANK)
  const tape4 = new Tape([BLANK], BLANK)
  const tapes = [tape1, tape2, tape3, tape4]

  const tmSteps = []
  const tokens = []
  let stepNumber = 0

  const recordStep = ({ prevState, nextState, writes = [null, null, null, null], moves = ['S', 'S', 'S', 'S'], writeMask = [false, false, false, false], halted = false, accepted = false }) => {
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
      phase: 'tokenize',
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

  const emitToken = (token) => {
    const symbol = tokenToTapeSymbol(token)
    tokens.push(token)
    recordStep({
      prevState: 'q_emit',
      nextState: 'q_scan',
      writes: [null, null, symbol, null],
      writeMask: [false, false, true, false],
      moves: ['S', 'S', 'R', 'S'],
    })
  }

  let i = 0
  while (i < sourceCode.length) {
    const char = sourceCode[i]

    if (/\s/.test(char)) {
      recordStep({
        prevState: 'q_scan',
        nextState: 'q_scan',
        moves: ['R', 'S', 'S', 'S'],
      })
      i += 1
      continue
    }

    if (char === '/' && sourceCode[i + 1] === '/') {
      while (i < sourceCode.length && sourceCode[i] !== '\n') {
        recordStep({
          prevState: 'q_comment',
          nextState: 'q_comment',
          moves: ['R', 'S', 'S', 'S'],
        })
        i += 1
      }
      continue
    }

    if (char === '/' && sourceCode[i + 1] === '*') {
      recordStep({
        prevState: 'q_comment',
        nextState: 'q_comment',
        moves: ['R', 'S', 'S', 'S'],
      })
      i += 1
      while (i < sourceCode.length) {
        const isEnd = sourceCode[i] === '*' && sourceCode[i + 1] === '/'
        recordStep({
          prevState: 'q_comment',
          nextState: 'q_comment',
          moves: ['R', 'S', 'S', 'S'],
        })
        i += 1
        if (isEnd) {
          recordStep({
            prevState: 'q_comment',
            nextState: 'q_scan',
            moves: ['R', 'S', 'S', 'S'],
          })
          i += 1
          break
        }
      }
      continue
    }

    if (char === '"' || char === "'" || char === '`') {
      const quote = char
      let value = quote
      const startPos = i
      recordStep({
        prevState: 'q_string',
        nextState: 'q_string',
        moves: ['R', 'S', 'S', 'S'],
      })
      i += 1

      while (i < sourceCode.length) {
        value += sourceCode[i]
        const escaped = sourceCode[i - 1] === '\\'
        const closed = sourceCode[i] === quote && !escaped
        recordStep({
          prevState: 'q_string',
          nextState: closed ? 'q_emit' : 'q_string',
          moves: ['R', 'S', 'S', 'S'],
        })
        i += 1
        if (closed) {
          break
        }
      }

      emitToken({ type: 'STRING', value, position: startPos })
      continue
    }

    if (isDigit(char)) {
      const startPos = i
      let value = ''
      while (i < sourceCode.length && /[0-9.]/.test(sourceCode[i])) {
        value += sourceCode[i]
        recordStep({
          prevState: 'q_number',
          nextState: 'q_number',
          moves: ['R', 'S', 'S', 'S'],
        })
        i += 1
      }

      emitToken({ type: 'NUMBER', value, position: startPos })
      continue
    }

    if (isIdentifierStart(char)) {
      const startPos = i
      let value = ''
      while (i < sourceCode.length && isIdentifierPart(sourceCode[i])) {
        value += sourceCode[i]
        recordStep({
          prevState: 'q_ident',
          nextState: 'q_ident',
          moves: ['R', 'S', 'S', 'S'],
        })
        i += 1
      }

      emitToken({
        type: keywordSet.has(value) ? 'KEYWORD' : 'IDENTIFIER',
        value,
        position: startPos,
      })
      continue
    }

    const threeChar = sourceCode.slice(i, i + 3)
    const twoChar = sourceCode.slice(i, i + 2)
    let op = null
    if (OPERATORS.includes(threeChar)) {
      op = threeChar
    } else if (OPERATORS.includes(twoChar)) {
      op = twoChar
    } else if (OPERATORS.includes(char)) {
      op = char
    }

    if (op) {
      const startPos = i
      for (let step = 0; step < op.length; step += 1) {
        recordStep({
          prevState: 'q_scan',
          nextState: step === op.length - 1 ? 'q_emit' : 'q_scan',
          moves: ['R', 'S', 'S', 'S'],
        })
      }
      i += op.length
      emitToken({ type: 'OPERATOR', value: op, position: startPos })
      continue
    }

    if (DELIMITERS.has(char)) {
      const startPos = i
      recordStep({
        prevState: 'q_scan',
        nextState: 'q_emit',
        moves: ['R', 'S', 'S', 'S'],
      })
      i += 1
      emitToken({ type: 'DELIMITER', value: char, position: startPos })
      continue
    }

    recordStep({
      prevState: 'q_scan',
      nextState: 'q_scan',
      moves: ['R', 'S', 'S', 'S'],
    })
    i += 1
  }

  recordStep({
    prevState: 'q_scan',
    nextState: 'q_done',
    halted: true,
    accepted: true,
  })

  return {
    tokens,
    tmSteps,
    tape1Content: inputChars,
    tape3Content: tokens.map(tokenToTapeSymbol),
  }
}
