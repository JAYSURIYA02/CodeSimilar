export class Tape {
  constructor(initialContent = [], blankSymbol = 'B') {
    this.blankSymbol = blankSymbol
    this.reset(initialContent)
  }

  _normalizeSymbol(symbol) {
    if (symbol === null || symbol === undefined || symbol === '') {
      return this.blankSymbol
    }
    return symbol
  }

  _safeRead(index) {
    if (index < 0 || index >= this.cells.length) {
      return this.blankSymbol
    }
    return this._normalizeSymbol(this.cells[index])
  }

  read() {
    return this._safeRead(this.headPos)
  }

  write(symbol) {
    this.cells[this.headPos] = this._normalizeSymbol(symbol)
  }

  moveLeft() {
    if (this.headPos === 0) {
      this.cells.unshift(this.blankSymbol)
      return
    }
    this.headPos -= 1
  }

  moveRight() {
    this.headPos += 1
    if (this.headPos >= this.cells.length) {
      this.cells.push(this.blankSymbol)
    }
  }

  getSnapshot() {
    return {
      cells: [...this.cells],
      headPos: this.headPos,
    }
  }

  getWindow(radius = 10) {
    const window = []
    const start = this.headPos - radius
    const end = this.headPos + radius

    for (let index = start; index <= end; index += 1) {
      window.push({
        index,
        symbol: this._safeRead(index),
        isHead: index === this.headPos,
      })
    }

    return window
  }

  reset(content = []) {
    this.cells = (Array.isArray(content) ? content : [content]).map((symbol) => this._normalizeSymbol(symbol))
    if (this.cells.length === 0) {
      this.cells = [this.blankSymbol]
    }
    this.headPos = 0
  }
}
