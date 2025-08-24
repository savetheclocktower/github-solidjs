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
export type RegionByInformalName<T extends RegionInformalName> = RegionInformalNamesToFormalNames[T];
type RegionWhenFullCallbacks<T = unknown> = Record<RegionInformalName, () => T> & {
    default?: () => T;
};
type RegionWhenPartialCallbacks<T = unknown> = Partial<Record<RegionInformalName, () => T>> & {
    default: () => T;
};
/**
 * The parameters that may be passed to {@link Region#when}. You must _either_
 * ensure that all four region types are present in the object _or_ specify a
 * `default` property as a fallback.
 */
type RegionWhenCallbacks<T = unknown> = RegionWhenFullCallbacks<T> | RegionWhenPartialCallbacks<T>;
export declare class Region {
    static origin: string;
    static subclassForInformalName(informalName: RegionInformalName): typeof Addition | typeof Deletion | typeof Unchanged | typeof NoNewline;
    static informalNameForSubclass(subclass: Region): RegionInformalName;
    marker: Marker;
    constructor(marker: Marker);
    getMarker(): Marker;
    getRange(): Range;
    getStartBufferRow(): number;
    getEndBufferRow(): number;
    includesBufferRow(row: number): boolean;
    intersectRows(rowSet: Set<number>, includeGaps: boolean): {
        intersection: Range;
        gap: boolean;
    }[];
    isAddition(): boolean;
    isDeletion(): boolean;
    isUnchanged(): boolean;
    isNoNewline(): boolean;
    getBufferRows(): number[];
    bufferRowCount(): number;
    when<T = unknown>(callbacks: RegionWhenCallbacks<T>): T;
    updateMarkers(map: Map<Marker, Marker>): void;
    destroyMarkers(): void;
    toStringIn(buffer: TextBuffer): string;
    /**
     * Construct a string containing internal diagnostic information.
     */
    inspect(opts?: {}): string;
    isChange(): boolean;
}
export declare class Addition extends Region {
    static origin: "+";
    static layerName: LayerName;
    isAddition(): boolean;
    invertIn(nextBuffer: TextBuffer): Deletion;
}
export declare class Deletion extends Region {
    static origin: "-";
    static layerName: LayerName;
    isDeletion(): boolean;
    invertIn(nextBuffer: TextBuffer): Addition;
}
export declare class Unchanged extends Region {
    static origin: " ";
    static layerName: LayerName;
    isUnchanged(): boolean;
    isChange(): boolean;
    invertIn(nextBuffer: TextBuffer): Unchanged;
}
export declare class NoNewline extends Region {
    static origin: "\\";
    static layerName: LayerName;
    isNoNewline(): boolean;
    isChange(): boolean;
    invertIn(nextBuffer: TextBuffer): NoNewline;
}
export {};
