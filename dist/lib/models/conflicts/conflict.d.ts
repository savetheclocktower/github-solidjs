import { DisplayMarkerLayer, PointCompatible, TextEditor } from 'atom';
import { Readable } from 'stream';
import { ConflictPosition, Position } from './position';
import Separator from './separator';
import Side from './side';
import { ConflictSource, Source } from './source';
export interface AbstractVisitor {
    visitOurSide(position: Position, bannerRow: number, textRowStart: number, textRowEnd: number): boolean | void;
    visitBaseSide(bannerRow: number, textRowStart: number, textRowEnd: number): boolean | void;
    visitSeparator(sepRowStart: number): boolean | void;
    visitTheirSide(position: Position, bannerRow: number, textRowStart: number, textRowEnd: number): boolean | void;
}
/**
 * Conflict parser visitor that marks each buffer range and assembles a Conflict from the
 * pieces.
 */
export declare class ConflictVisitor implements AbstractVisitor {
    editor: TextEditor;
    layer: DisplayMarkerLayer;
    ours: Side | null;
    base: Side | null;
    theirs: Side | null;
    separator: Separator | null;
    /**
     * editor - [TextEditor] displaying the conflicting text.
     * layer - [DisplayMarkerLayer] to created conflict markers on.
     */
    constructor(editor: TextEditor, layer: DisplayMarkerLayer);
    /**
     * position - [Position] one of TOP or BOTTOM.
     * bannerRow - [Integer] of the buffer row that contains our side's banner.
     * textRowStart - [Integer] of the first buffer row that contain this side's text.
     * textRowEnd - [Integer] of the first buffer row beyond the extend of this side's text.
     */
    visitOurSide(position: Position, bannerRow: number, textRowStart: number, textRowEnd: number): void;
    /**
     * bannerRow - [Integer] the buffer row that contains our side's banner.
     * textRowStart - [Integer] first buffer row that contain this side's text.
     * textRowEnd - [Integer] first buffer row beyond the extend of this side's text.
     */
    visitBaseSide(bannerRow: number, textRowStart: number, textRowEnd: number): void;
    /**
     * sepRowStart - [Integer] buffer row that contains the "=======" separator.
     */
    visitSeparator(sepRowStart: number): void;
    /**
     * position - [Position] alignment within the conflict marker: TOP or BOTTOM.
     * bannerRow - [Integer] the buffer row that contains our side's banner.
     * textRowStart - [Integer] first buffer row that contain this side's text.
     * textRowEnd - [Integer] first buffer row beyond the extent of this side's text.
     */
    visitTheirSide(position: Position, bannerRow: number, textRowStart: number, textRowEnd: number): void;
    markSide(position: Position, source: Source, bannerRow: number, textRowStart: number, textRowEnd: number): Side;
    /**
     * Parse the banner description for the current side from a banner row.
     *
     * bannerRow - [Integer] buffer row containing the <, |, or > marker
     */
    sideDescription(bannerRow: number): string;
    conflict(): Conflict;
}
export default class Conflict {
    separator: Separator;
    bySource: Partial<Record<ConflictSource, Side>>;
    byPosition: Partial<Record<ConflictPosition, Side>>;
    resolution: Side | null;
    constructor(ours: Side | null | undefined, separator: Separator, base: Side | null | undefined, theirs: Side | null | undefined);
    getKey(): string | undefined;
    isResolved(): boolean;
    resolveAs(source: Source): void;
    getSides(): Side[];
    getChosenSide(): Side | null;
    getUnchosenSides(): Side[];
    getSide(source: Source): Side | undefined;
    /**
     * Return a `Side` containing a buffer point, or `undefined` if none do.
     */
    getSideContaining(point: PointCompatible): Side | undefined;
    /**
     * Return a `Range` that encompasses the entire Conflict region.
     */
    getRange(): import("atom").Range;
    /**
     * Determine whether or not a buffer position is contained within this conflict.
     */
    includesPoint(point: PointCompatible): boolean;
    /**
     * Return the `DisplayMarker` that immediately follows the `Side` in a given
     * `Position`. Return `null` if no such marker exists.
     */
    markerAfter(position: Position): import("atom").DisplayMarker | undefined;
    getSeparator(): Separator;
    /**
     * Parse any conflict markers in a TextEditor's buffer and return a Conflict
     * that contains markers corresponding to each.
     *
     * editor [TextEditor] The editor to search.
     * layer [DisplayMarkerLayer] Marker layer to create markers on.
     * return [Array<Conflict>] A (possibly empty) collection of parsed Conflicts.
     */
    static allFromEditor(editor: TextEditor, layer: DisplayMarkerLayer, isRebase?: boolean): Conflict[];
    /**
     * Return the number of conflict markers present in a streamed file.
     */
    static countFromStream(stream: Readable, isRebase?: boolean): Promise<number>;
}
