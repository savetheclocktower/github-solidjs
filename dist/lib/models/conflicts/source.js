'use strict';

function isConflictSource(name) {
  return name === 'ours' || name === 'theirs' || name === 'base';
}
function assertIsConflictSource(name) {
  if (!isConflictSource(name)) {
    throw new Error('Invalid source name: must be one of ours, theirs, or base');
  }
}
class Source {
  constructor(name, uiString, cssClass) {
    let lowercaseName = name.toLowerCase();
    assertIsConflictSource(lowercaseName);
    this.name = lowercaseName;
    this.uiString = uiString;
    this.cssClass = cssClass;
  }
  when(actions) {
    const chosen = actions[this.name] || actions.default || (() => {
      throw new Error(`Unexpected conflict side source: ${this.name}`);
    });
    return chosen();
  }
  getName() {
    return this.name;
  }
  getCSSClass() {
    return this.cssClass;
  }
  getBannerCSSClass() {
    return this.cssClass + 'Banner';
  }
  getBlockCSSClass() {
    return this.cssClass + 'Block';
  }
  toUIString() {
    return this.uiString;
  }
  toString() {
    return `<Source: ${this.name.toUpperCase()}>`;
  }
}
const OURS = new Source('OURS', 'our changes', 'github-ConflictOurs');
const THEIRS = new Source('THEIRS', 'their changes', 'github-ConflictTheirs');
const BASE = new Source('BASE', 'common ancestor', 'github-ConflictBase');

exports.BASE = BASE;
exports.OURS = OURS;
exports.Source = Source;
exports.THEIRS = THEIRS;
exports.assertIsConflictSource = assertIsConflictSource;
