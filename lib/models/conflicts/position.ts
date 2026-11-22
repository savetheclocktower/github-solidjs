export type ConflictPosition = 'top' | 'middle' | 'bottom';

// type ConflictPositionActions<T> = Record<ConflictPosition | 'default', () => T>;

type ConflictPositionFullCallbacks<T = unknown> = Record<
  ConflictPosition,
  () => T
> & { default?: () => T };
type ConflictPositionPartialCallbacks<T = unknown> = Partial<
  Record<ConflictPosition, () => T>
> & { default: () => T };

/**
 * The parameters that may be passed to {@link Position#when}. You must _either_
 * ensure that all positions are present in the object _or_ specify a
 * `default` property as a fallback.
 */
type ConflictPositionCallbacks<T = unknown> =
  ConflictPositionFullCallbacks<T> | ConflictPositionPartialCallbacks<T>;

function isConflictPosition(name: string): name is ConflictPosition {
  return name === 'top' || name === 'middle' || name === 'bottom';
}

function assertIsConflictPosition(
  name: string
): asserts name is ConflictPosition {
  if (!isConflictPosition(name)) {
    throw new Error(
      'Invalid source name: must be one of top, middle, or bottom'
    );
  }
}

export class Position {
  name: ConflictPosition;
  cssClass: string;
  constructor(name: string, cssClass: string) {
    let lowercaseName = name.toLowerCase();
    assertIsConflictPosition(lowercaseName);
    this.name = lowercaseName;

    this.cssClass = cssClass;
  }

  getName() {
    return this.name;
  }

  when<T>(actions: ConflictPositionCallbacks<T>) {
    const chosen =
      actions[this.name] ||
      actions.default ||
      (() => {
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

export const TOP = new Position('TOP', 'github-ConflictTop');
export const MIDDLE = new Position('MIDDLE', 'github-ConflictMiddle');
export const BOTTOM = new Position('BOTTOM', 'github-ConflictBottom');
