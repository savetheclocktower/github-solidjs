import {
  DisplayMarkerLayer,
  PointCompatible,
  RangeCompatible,
  TextEditor
} from 'atom';
import { Readable } from 'stream';

import Banner from './banner';
import { ConflictParser, Result } from './parser';
import { ChunkAdapter, EditorAdapter } from './parser/adapter';
import { NoopVisitor } from './parser/noop-visitor';
import { ConflictPosition, MIDDLE, Position } from './position';
import Separator from './separator';
import Side from './side';
import { BASE, ConflictSource, OURS, Source, THEIRS } from './source';

// Regular expression that matches the beginning of a potential conflict.
const CONFLICT_START_REGEX = /^<{7} ([^\r\n]+)\r?\n/g;

export interface AbstractVisitor {
  visitOurSide(
    position: Position,
    bannerRow: number,
    textRowStart: number,
    textRowEnd: number
  ): boolean | void;
  visitBaseSide(
    bannerRow: number,
    textRowStart: number,
    textRowEnd: number
  ): boolean | void;
  visitSeparator(sepRowStart: number): boolean | void;
  visitTheirSide(
    position: Position,
    bannerRow: number,
    textRowStart: number,
    textRowEnd: number
  ): boolean | void;
}

/**
 * Conflict parser visitor that marks each buffer range and assembles a Conflict from the
 * pieces.
 */
export class ConflictVisitor implements AbstractVisitor {
  editor: TextEditor;
  layer: DisplayMarkerLayer;

  ours: Side | null = null;
  base: Side | null = null;
  theirs: Side | null = null;
  separator: Separator | null = null;

  /**
   * editor - [TextEditor] displaying the conflicting text.
   * layer - [DisplayMarkerLayer] to created conflict markers on.
   */
  constructor(editor: TextEditor, layer: DisplayMarkerLayer) {
    this.editor = editor;
    this.layer = layer;
  }

  /**
   * position - [Position] one of TOP or BOTTOM.
   * bannerRow - [Integer] of the buffer row that contains our side's banner.
   * textRowStart - [Integer] of the first buffer row that contain this side's text.
   * textRowEnd - [Integer] of the first buffer row beyond the extend of this side's text.
   */
  visitOurSide(
    position: Position,
    bannerRow: number,
    textRowStart: number,
    textRowEnd: number
  ) {
    this.ours = this.markSide(
      position,
      OURS,
      bannerRow,
      textRowStart,
      textRowEnd
    );
  }

  /**
   * bannerRow - [Integer] the buffer row that contains our side's banner.
   * textRowStart - [Integer] first buffer row that contain this side's text.
   * textRowEnd - [Integer] first buffer row beyond the extend of this side's text.
   */
  visitBaseSide(bannerRow: number, textRowStart: number, textRowEnd: number) {
    this.base = this.markSide(
      MIDDLE,
      BASE,
      bannerRow,
      textRowStart,
      textRowEnd
    );
  }

  /**
   * sepRowStart - [Integer] buffer row that contains the "=======" separator.
   */
  visitSeparator(sepRowStart: number) {
    let separatorRange: RangeCompatible = [
      [sepRowStart, 0],
      [sepRowStart + 1, 0]
    ];
    const marker = this.layer.markBufferRange(separatorRange, {
      invalidate: 'surround',
      exclusive: true
    });
    this.separator = new Separator(this.editor, marker);
  }

  /**
   * position - [Position] alignment within the conflict marker: TOP or BOTTOM.
   * bannerRow - [Integer] the buffer row that contains our side's banner.
   * textRowStart - [Integer] first buffer row that contain this side's text.
   * textRowEnd - [Integer] first buffer row beyond the extent of this side's text.
   */
  visitTheirSide(
    position: Position,
    bannerRow: number,
    textRowStart: number,
    textRowEnd: number
  ) {
    this.theirs = this.markSide(
      position,
      THEIRS,
      bannerRow,
      textRowStart,
      textRowEnd
    );
  }

  markSide(
    position: Position,
    source: Source,
    bannerRow: number,
    textRowStart: number,
    textRowEnd: number
  ) {
    const blockCol = position.when({
      top: () => 0,
      middle: () => 0,
      bottom: () => this.editor.lineTextForBufferRow(bannerRow).length
    });
    const blockRange: RangeCompatible = [
      [bannerRow, blockCol],
      [bannerRow, blockCol]
    ];
    const blockMarker = this.layer.markBufferRange(blockRange, {
      invalidate: 'surround',
      exclusive: true
    });

    const description = this.sideDescription(bannerRow);
    const bannerRange: RangeCompatible = [
      [bannerRow, 0],
      [bannerRow + 1, 0]
    ];
    const bannerMarker = this.layer.markBufferRange(bannerRange, {
      invalidate: 'surround',
      exclusive: true
    });
    const originalBannerText = this.editor.getTextInBufferRange(bannerRange);
    const banner = new Banner(
      this.editor,
      bannerMarker,
      description,
      originalBannerText
    );

    const textRange: RangeCompatible = [
      [textRowStart, 0],
      [textRowEnd, 0]
    ];
    const sideMarker = this.layer.markBufferRange(textRange, {
      invalidate: 'surround',
      exclusive: false
    });
    const originalText = this.editor.getTextInBufferRange(textRange);

    return new Side(
      this.editor,
      sideMarker,
      blockMarker,
      source,
      position,
      banner,
      originalText
    );
  }

  /**
   * Parse the banner description for the current side from a banner row.
   *
   * bannerRow - [Integer] buffer row containing the <, |, or > marker
   */
  sideDescription(bannerRow: number) {
    return (
      this.editor
        .lineTextForBufferRow(bannerRow)
        .match(/^[<|>]{7} (.*)$/)?.[1] ?? ''
    );
  }

  conflict() {
    if (!this.separator) {
      throw new Error('Separator not present');
    }
    return new Conflict(this.ours, this.separator, this.base, this.theirs);
  }
}

export default class Conflict {
  separator: Separator;
  bySource: Partial<Record<ConflictSource, Side>> = {};
  byPosition: Partial<Record<ConflictPosition, Side>> = {};

  resolution: Side | null = null;

  constructor(
    ours: Side | null | undefined,
    separator: Separator,
    base: Side | null | undefined,
    theirs: Side | null | undefined
  ) {
    this.separator = separator;

    for (let side of [ours, base, theirs]) {
      if (!side) continue;
      this.bySource[side.getSource().getName()] = side;
      this.byPosition[side.getPosition().getName()] = side;
    }

    this.resolution = null;
  }

  getKey(): number | undefined {
    return this.getSide(OURS)?.getMarker()?.id;
  }

  isResolved() {
    return this.resolution !== null;
  }

  resolveAs(source: Source) {
    this.resolution = this.getSide(source) ?? null;
  }

  getSides(): Side[] {
    let sources: ConflictSource[] = ['ours', 'base', 'theirs'];
    return sources
      .map((sourceName) => this.bySource[sourceName])
      .filter((side) => !!side);
  }

  getChosenSide() {
    return this.resolution;
  }

  getUnchosenSides() {
    return this.getSides().filter((side) => side !== this.resolution);
  }

  getSide(source: Source): Side | undefined {
    return this.bySource[source.getName()];
  }

  /**
   * Return a `Side` containing a buffer point, or `undefined` if none do.
   */
  getSideContaining(point: PointCompatible) {
    return this.getSides().find((side) => side.includesPoint(point));
  }

  /**
   * Return a `Range` that encompasses the entire Conflict region.
   */
  getRange() {
    const topRange = this.byPosition.top?.getRange();
    const bottomRange = this.byPosition.bottom?.getRange();
    if (!topRange || !bottomRange) {
      throw new Error('Top or bottom range missing');
    }
    return topRange.union(bottomRange);
  }

  /**
   * Determine whether or not a buffer position is contained within this conflict.
   */
  includesPoint(point: PointCompatible) {
    return this.getRange().containsPoint(point);
  }

  /**
   * Return the `DisplayMarker` that immediately follows the `Side` in a given
   * `Position`. Return `null` if no such marker exists.
   */
  markerAfter(position: Position) {
    return position.when({
      top: () =>
        this.byPosition.middle
          ? this.byPosition.middle.getBannerMarker()
          : this.getSeparator().getMarker(),
      middle: () => this.getSeparator().getMarker(),
      bottom: () => this.byPosition.bottom?.getBannerMarker()
    });
  }

  getSeparator() {
    return this.separator;
  }

  /**
   * Parse any conflict markers in a TextEditor's buffer and return a Conflict
   * that contains markers corresponding to each.
   *
   * editor [TextEditor] The editor to search.
   * layer [DisplayMarkerLayer] Marker layer to create markers on.
   * return [Array<Conflict>] A (possibly empty) collection of parsed Conflicts.
   */
  static allFromEditor(
    editor: TextEditor,
    layer: DisplayMarkerLayer,
    isRebase: boolean = false
  ) {
    const conflicts: Conflict[] = [];
    let lastRow = -1;

    editor.getBuffer().scan(CONFLICT_START_REGEX, (m) => {
      const conflictStartRow = m.range.start.row;
      if (conflictStartRow < lastRow) {
        // Match within an already-parsed conflict.
        return;
      }

      const adapter = new EditorAdapter(editor, conflictStartRow);
      const visitor = new ConflictVisitor(editor, layer);
      const parser = new ConflictParser(adapter, visitor, isRebase);

      if (parser.parse().wasSuccessful()) {
        conflicts.push(visitor.conflict());
      }

      lastRow = adapter.getCurrentRow();
    });

    return conflicts;
  }

  /**
   * Return the number of conflict markers present in a streamed file.
   */
  static countFromStream(stream: Readable, isRebase = false) {
    return new Promise<number>((resolve, reject) => {
      let count = 0;
      let lastResult: Result | null = null;
      let lastPartialMarker = '';

      stream.on('data', (chunk) => {
        const adapter = new ChunkAdapter(lastPartialMarker + chunk);
        if (!lastResult) {
          if (!adapter.advanceTo(CONFLICT_START_REGEX)) {
            lastPartialMarker = adapter.getLastPartialMarker();
            return;
          }
        }
        do {
          const parser = new ConflictParser(
            adapter,
            new NoopVisitor(),
            isRebase
          );
          const result = lastResult
            ? parser.continueFrom(lastResult)
            : parser.parse();

          if (result.wasSuccessful()) {
            count++;
          } else {
            lastResult = result;
          }
        } while (adapter.advanceTo(CONFLICT_START_REGEX));

        lastPartialMarker = adapter.getLastPartialMarker();
      });

      stream.on('error', reject);

      stream.on('end', () => resolve(count));
    });
  }
}
