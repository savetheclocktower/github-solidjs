'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

class IDSequence {
  constructor() {
    this.current = 0;
  }
  nextID() {
    const id = this.current;
    this.current++;
    return id;
  }
}
const seq = new IDSequence();
function nextID() {
  return seq.nextID().toString();
}

exports.default = IDSequence;
exports.nextID = nextID;
