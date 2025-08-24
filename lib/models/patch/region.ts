import { Marker, Range, TextBuffer } from 'atom';

import { LayerName } from './patch-buffer';

export interface RegionConstructor<T extends Region = Region> {
  new (...args: any[]): T;
  origin: string;
  layerName: LayerName;
}

interface RegionInformalNamesToFormalNames {
  addition: Addition;
  deletion: Deletion;
  unchanged: Unchanged;
  nonewline: NoNewline;
}

export type RegionInformalName = keyof RegionInformalNamesToFormalNames;

export type RegionByInformalName<T extends RegionInformalName> =
  RegionInformalNamesToFormalNames[T];

type RegionWhenFullCallbacks<T = unknown> = Record<
  RegionInformalName,
  () => T
> & { default?: () => T };
type RegionWhenPartialCallbacks<T = unknown> = Partial<
  Record<RegionInformalName, () => T>
> & { default: () => T };

/**
 * The parameters that may be passed to {@link Region#when}. You must _either_
 * ensure that all four region types are present in the object _or_ specify a
 * `default` property as a fallback.
 */
type RegionWhenCallbacks<T = unknown> =
  | RegionWhenFullCallbacks<T>
  | RegionWhenPartialCallbacks<T>;

export class Region {
  static origin = '';

  static subclassForInformalName(informalName: RegionInformalName) {
    let map = {
      addition: Addition,
      deletion: Deletion,
      unchanged: Unchanged,
      nonewline: NoNewline
    };
    if (!(informalName in map)) {
      throw new Error('Invalid region name');
    }
    return map[informalName];
  }

  static informalNameForSubclass(subclass: Region): RegionInformalName {
    if (subclass.constructor === Addition) {
      return 'addition';
    }
    if (subclass.constructor === Deletion) {
      return 'deletion';
    }
    if (subclass.constructor === Unchanged) {
      return 'unchanged';
    }
    if (subclass.constructor === NoNewline) {
      return 'nonewline';
    }
    throw new Error('Unrecognized region');
  }

  marker: Marker;

  constructor(marker: Marker) {
    this.marker = marker;
  }

  getMarker() {
    return this.marker;
  }

  getRange() {
    return this.marker.getRange();
  }

  getStartBufferRow() {
    return this.getRange().start.row;
  }

  getEndBufferRow() {
    return this.getRange().end.row;
  }

  includesBufferRow(row: number) {
    return this.getRange().intersectsRow(row);
  }

  /*
   * intersectRows breaks a Region into runs of rows that are included in
   * rowSet and rows that are not. For example:
   *  @this Region        row 10-20
   *  @param rowSet       row 11, 12, 13, 17, 19
   *  @param includeGaps  true (whether the result will include gaps or not)
   *  @return an array of regions like this:
   *    (10, gap = true) (11, 12, 13, gap = false) (14, 15, 16, gap = true)
   *    (17, gap = false) (18, gap = true) (19, gap = false) (20, gap = true)
   */
  intersectRows(rowSet: Set<number>, includeGaps: boolean) {
    const intersections: Array<{ intersection: Range; gap: boolean }> = [];
    let withinIntersection = false;

    let currentRow = this.getRange().start.row;
    let nextStartRow = currentRow;

    const finishRowRange = (isGap: boolean) => {
      if (isGap && !includeGaps) {
        nextStartRow = currentRow;
        return;
      }

      if (currentRow <= this.getRange().start.row) {
        return;
      }

      intersections.push({
        intersection: Range.fromObject([
          [nextStartRow, 0],
          [currentRow - 1, Infinity]
        ]),
        gap: isGap
      });

      nextStartRow = currentRow;
    };

    while (currentRow <= this.getRange().end.row) {
      if (rowSet.has(currentRow) && !withinIntersection) {
        // One row past the end of a gap. Start of intersecting row range.
        finishRowRange(true);
        withinIntersection = true;
      } else if (!rowSet.has(currentRow) && withinIntersection) {
        // One row past the end of intersecting row range. Start of the next gap.
        finishRowRange(false);
        withinIntersection = false;
      }

      currentRow++;
    }

    finishRowRange(!withinIntersection);
    return intersections;
  }

  isAddition() {
    return false;
  }

  isDeletion() {
    return false;
  }

  isUnchanged() {
    return false;
  }

  isNoNewline() {
    return false;
  }

  getBufferRows() {
    return this.getRange().getRows();
  }

  bufferRowCount() {
    return this.getRange().getRowCount();
  }

  when<T = unknown>(callbacks: RegionWhenCallbacks<T>): T {
    let informalName = Region.informalNameForSubclass(this);
    const callback = callbacks[informalName] ?? callbacks.default;
    if (!callback) {
      throw new Error(
        'Incomplete implementation of Region#when; if some region types are missing, `default` callback must be present'
      );
    }
    return callback();
  }

  updateMarkers(map: Map<Marker, Marker>) {
    this.marker = map.get(this.marker) || this.marker;
  }

  destroyMarkers() {
    this.marker.destroy();
  }

  toStringIn(buffer: TextBuffer) {
    const raw = buffer.getTextInRange(this.getRange());
    // @ts-ignore
    let origin = this.constructor.origin;
    return (
      origin +
      raw.replace(/\r?\n/g, '$&' + origin) +
      buffer.lineEndingForRow(this.getRange().end.row)
    );
  }

  /**
   * Construct a string containing internal diagnostic information.
   */
  inspect(opts = {}) {
    const options = {
      indent: 0,
      ...opts
    };

    let indentation = '';
    for (let i = 0; i < options.indent; i++) {
      indentation += ' ';
    }

    let inspectString = `${indentation}(${this.constructor.name} marker=${this.marker.id})`;
    if (this.marker.isDestroyed()) {
      inspectString += ' [destroyed]';
    }
    if (!this.marker.isValid()) {
      inspectString += ' [invalid]';
    }
    return inspectString + '\n';
  }

  isChange() {
    return true;
  }
}

export class Addition extends Region {
  static origin = '+' as const;

  static layerName: LayerName = 'addition';

  isAddition() {
    return true;
  }

  invertIn(nextBuffer: TextBuffer) {
    return new Deletion(nextBuffer.markRange(this.getRange()));
  }
}

export class Deletion extends Region {
  static origin = '-' as const;

  static layerName: LayerName = 'deletion';

  isDeletion() {
    return true;
  }

  invertIn(nextBuffer: TextBuffer) {
    return new Addition(nextBuffer.markRange(this.getRange()));
  }
}

export class Unchanged extends Region {
  static origin = ' ' as const;

  static layerName: LayerName = 'unchanged';

  isUnchanged() {
    return true;
  }

  isChange() {
    return false;
  }

  invertIn(nextBuffer: TextBuffer) {
    return new Unchanged(nextBuffer.markRange(this.getRange()));
  }
}

export class NoNewline extends Region {
  static origin = '\\' as const;

  static layerName: LayerName = 'nonewline';

  isNoNewline() {
    return true;
  }

  isChange() {
    return false;
  }

  invertIn(nextBuffer: TextBuffer) {
    return new NoNewline(nextBuffer.markRange(this.getRange()));
  }
}
