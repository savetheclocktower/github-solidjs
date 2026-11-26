'use strict';

/**
 * Input adapter to facilitate parsing conflicts from text loaded into an
 * editor.
 */
class EditorAdapter {
  constructor(editor, startRow) {
    this.editor = editor;
    this.currentRow = startRow;
  }
  getCurrentRow() {
    return this.currentRow;
  }
  getCurrentLine() {
    return this.editor.lineTextForBufferRow(this.currentRow);
  }
  advanceRow() {
    this.currentRow++;
  }
  isAtEnd() {
    return this.currentRow > this.editor.getLastBufferRow();
  }
}
/**
 * Input adapter for parsing conflicts from a chunk of text arriving from a
 * `ReadStream`.
 */
class ChunkAdapter {
  constructor(chunk) {
    this.lineEndRx = /\r?\n/g;
    this.lineStartPosition = 0;
    this.eof = false;
    // For `getCurrentRow`: the row of `countedTo`, a position in the chunk.
    this.row = 0;
    this.countedTo = 0;
    this.chunk = chunk;
    this.advanceRow();
  }
  advanceTo(pattern) {
    if (this.eof) return false;
    const rx = new RegExp(pattern.source, 'gm');
    rx.lastIndex = this.lineStartPosition;
    const match = rx.exec(this.chunk);
    if (match) {
      this.lineEndRx.lastIndex = match.index;
      return true;
    } else {
      return false;
    }
  }
  /**
   * The current row within this chunk. Counted on demand, since `advanceTo`
   * can skip any number of lines; the current line only ever moves forward,
   * so each line break is counted once.
   */
  getCurrentRow() {
    for (let i = this.countedTo; i < this.lineStartPosition; i++) {
      if (this.chunk[i] === '\n') this.row++;
    }
    this.countedTo = Math.max(this.countedTo, this.lineStartPosition);
    return this.row;
  }
  getCurrentLine() {
    return this.currentLine;
  }
  advanceRow() {
    this.lineStartPosition = this.lineEndRx.lastIndex;
    if (this.lineEndRx.test(this.chunk)) {
      this.currentLine = this.chunk.slice(this.lineStartPosition, this.lineEndRx.lastIndex);
    } else {
      this.currentLine = this.chunk.slice(this.lineStartPosition);
      this.eof = true;
    }
  }
  isAtEnd() {
    return this.eof;
  }
  getLastPartialMarker() {
    const match = /[<|>=]{1,7} ?[^\r\n]*\r?$/.exec(this.chunk);
    return match ? match[0] : '';
  }
}

exports.ChunkAdapter = ChunkAdapter;
exports.EditorAdapter = EditorAdapter;
