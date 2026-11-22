'use strict';

function isConflictPosition(name) {
  return name === 'top' || name === 'middle' || name === 'bottom';
}
function assertIsConflictPosition(name) {
  if (!isConflictPosition(name)) {
    throw new Error('Invalid source name: must be one of top, middle, or bottom');
  }
}
class Position {
  constructor(name, cssClass) {
    let lowercaseName = name.toLowerCase();
    assertIsConflictPosition(lowercaseName);
    this.name = lowercaseName;
    this.cssClass = cssClass;
  }
  getName() {
    return this.name;
  }
  when(actions) {
    const chosen = actions[this.name] || actions.default || (() => {
      throw new Error(`Unexpected conflict side position: ${this.name}`);
    });
    return chosen();
  }
  getBlockCSSClass() {
    return this.cssClass + 'Block';
  }
  toString() {
    return `<Position: ${this.name.toUpperCase()}>`;
  }
}
const TOP = new Position('TOP', 'github-ConflictTop');
const MIDDLE = new Position('MIDDLE', 'github-ConflictMiddle');
const BOTTOM = new Position('BOTTOM', 'github-ConflictBottom');

exports.BOTTOM = BOTTOM;
exports.MIDDLE = MIDDLE;
exports.Position = Position;
exports.TOP = TOP;
