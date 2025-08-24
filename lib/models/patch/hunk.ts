import { Marker, TextBuffer } from 'atom';

import { LayerName } from './patch-buffer';
import { Region } from './region';

type HunkOptions = {
  oldStartRow: Hunk['oldStartRow'];
  newStartRow: Hunk['newStartRow'];
  oldRowCount: Hunk['oldRowCount'];
  newRowCount: Hunk['newRowCount'];
  sectionHeading: Hunk['sectionHeading'];
  marker: Hunk['marker'];
  regions: Hunk['regions'];
};

export default class Hunk {
  static layerName: LayerName = 'hunk';

  oldStartRow: number;
  newStartRow: number;
  oldRowCount: number;
  newRowCount: number;
  sectionHeading: string;
  marker: Marker;
  regions: Region[];

  constructor({
    oldStartRow,
    newStartRow,
    oldRowCount,
    newRowCount,
    sectionHeading,
    marker,
    regions
  }: HunkOptions) {
    this.oldStartRow = oldStartRow;
    this.newStartRow = newStartRow;
    this.oldRowCount = oldRowCount;
    this.newRowCount = newRowCount;
    this.sectionHeading = sectionHeading;

    this.marker = marker;
    this.regions = regions;
  }

  getOldStartRow() {
    return this.oldStartRow;
  }

  getNewStartRow() {
    return this.newStartRow;
  }

  getOldRowCount() {
    return this.oldRowCount;
  }

  getNewRowCount() {
    return this.newRowCount;
  }

  getHeader() {
    return `@@ -${this.oldStartRow},${this.oldRowCount} +${this.newStartRow},${this.newRowCount} @@`;
  }

  getSectionHeading() {
    return this.sectionHeading;
  }

  getRegions() {
    return this.regions;
  }

  getChanges() {
    return this.regions.filter((change) => change.isChange());
  }

  getMarker() {
    return this.marker;
  }

  getRange() {
    return this.getMarker().getRange();
  }

  getBufferRows() {
    return this.getRange().getRows();
  }

  bufferRowCount() {
    return this.getRange().getRowCount();
  }

  includesBufferRow(row: number) {
    return this.getRange().intersectsRow(row);
  }

  getOldRowAt(row: number) {
    let current = this.oldStartRow;

    for (const region of this.getRegions()) {
      if (region.includesBufferRow(row)) {
        const offset = row - region.getStartBufferRow();

        return region.when({
          unchanged: () => current + offset,
          addition: () => null,
          deletion: () => current + offset,
          nonewline: () => null
        });
      } else {
        current += region.when<number>({
          unchanged: () => region.bufferRowCount(),
          addition: () => 0,
          deletion: () => region.bufferRowCount(),
          nonewline: () => 0
        });
      }
    }

    return null;
  }

  getNewRowAt(row: number) {
    let current = this.newStartRow;

    for (const region of this.getRegions()) {
      if (region.includesBufferRow(row)) {
        const offset = row - region.getStartBufferRow();

        return region.when({
          unchanged: () => current + offset,
          addition: () => current + offset,
          deletion: () => null,
          nonewline: () => null
        });
      } else {
        current += region.when({
          unchanged: () => region.bufferRowCount(),
          addition: () => region.bufferRowCount(),
          deletion: () => 0,
          nonewline: () => 0
        });
      }
    }

    return null;
  }

  getMaxLineNumberWidth() {
    return Math.max(
      (this.oldStartRow + this.oldRowCount).toString().length,
      (this.newStartRow + this.newRowCount).toString().length
    );
  }

  changedLineCount() {
    return this.regions
      .filter((region) => region.isChange())
      .reduce((count, change) => count + change.bufferRowCount(), 0);
  }

  updateMarkers(map: Map<Marker, Marker>) {
    this.marker = map.get(this.marker) || this.marker;
    for (const region of this.regions) {
      region.updateMarkers(map);
    }
  }

  destroyMarkers() {
    this.marker.destroy();
    for (const region of this.regions) {
      region.destroyMarkers();
    }
  }

  toStringIn(buffer: TextBuffer) {
    return this.getRegions().reduce((str, region) => {
      return str + region.toStringIn(buffer);
    }, this.getHeader() + '\n');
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

    let inspectString = `${indentation}(Hunk marker=${this.marker.id}\n`;
    if (this.marker.isDestroyed()) {
      inspectString += ' [destroyed]';
    }
    if (!this.marker.isValid()) {
      inspectString += ' [invalid]';
    }
    for (const region of this.regions) {
      inspectString += region.inspect({ indent: options.indent + 2 });
    }
    inspectString += `${indentation})\n`;
    return inspectString;
  }
}
