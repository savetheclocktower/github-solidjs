export type ConflictSource = 'ours' | 'theirs' | 'base';

type ConflictSourceActions<T> = Record<ConflictSource | 'default', () => T>;

function isConflictSource(name: string): name is ConflictSource {
  return name === 'ours' || name === 'theirs' || name === 'base';
}

export function assertIsConflictSource(
  name: string
): asserts name is ConflictSource {
  if (!isConflictSource(name)) {
    throw new Error(
      'Invalid source name: must be one of ours, theirs, or base'
    );
  }
}

export class Source {
  name: ConflictSource;
  uiString: string;
  cssClass: string;

  constructor(name: string, uiString: string, cssClass: string) {
    let lowercaseName = name.toLowerCase();
    assertIsConflictSource(lowercaseName);
    this.name = lowercaseName;

    this.uiString = uiString;
    this.cssClass = cssClass;
  }

  when<T>(actions: ConflictSourceActions<T>) {
    const chosen =
      actions[this.name] ||
      actions.default ||
      (() => {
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

export const OURS = new Source('OURS', 'our changes', 'github-ConflictOurs');
export const THEIRS = new Source(
  'THEIRS',
  'their changes',
  'github-ConflictTheirs'
);
export const BASE = new Source(
  'BASE',
  'common ancestor',
  'github-ConflictBase'
);
