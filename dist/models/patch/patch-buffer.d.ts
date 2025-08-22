import { TextBuffer, Range, Point, MarkerLayer, FindMarkerOptions, Marker, PointCompatible, RangeCompatible } from 'atom';
declare const LAYER_NAMES: readonly ["unchanged", "addition", "deletion", "nonewline", "hunk", "patch"];
export type LayerName = typeof LAYER_NAMES[number];
type MarkerOptions = Parameters<MarkerLayer['markRange']>[1] & Record<string, unknown>;
type MarkerOptionsWithCallback = MarkerOptions & {
    callback?: (newMarker: Marker) => unknown;
};
export default class PatchBuffer {
    buffer: TextBuffer;
    layers: Record<LayerName, MarkerLayer>;
    constructor();
    getBuffer(): TextBuffer;
    getInsertionPoint(): Point;
    getLayer(layerName: LayerName): MarkerLayer;
    findMarkers(layerName: LayerName, params: FindMarkerOptions): Marker[];
    findAllMarkers(params: FindMarkerOptions): Marker[];
    markPosition(layerName: LayerName, position: PointCompatible, options: Parameters<MarkerLayer['markPosition']>[1]): Marker;
    markRange(layerName: LayerName, range: RangeCompatible, options: Parameters<MarkerLayer['markRange']>[1]): Marker;
    clearAllLayers(): void;
    createInserterAt(insertionPoint: any): Inserter;
    createInserterAtEnd(): Inserter;
    createSubBuffer(rangeLike: any, options?: {}): {
        patchBuffer: PatchBuffer;
        markerMap: Map<any, any>;
    };
    extractPatchBuffer(rangeLike: any, options?: {}): {
        patchBuffer: PatchBuffer;
        markerMap: Map<any, any>;
    };
    deleteLastNewline(): this;
    adopt(original: any): Map<any, any>;
    inspect(opts?: {}): string;
}
type MarkerBlueprint = {
    markerOpts: MarkerOptionsWithCallback;
    layerName: LayerName;
    range: Range;
};
type MarkerMapCallback = {
    markerMap?: Map<Marker, Marker>;
    callback?: (markerMap: Map<Marker, Marker>) => unknown;
};
declare class Inserter {
    patchBuffer: PatchBuffer;
    insertionPoint: Point;
    startPoint: Point;
    markerBlueprints: MarkerBlueprint[];
    markerMapCallbacks: MarkerMapCallback[];
    markersBefore: Set<Marker>;
    markersAfter: Set<Marker>;
    constructor(patchBuffer: PatchBuffer, insertionPoint: Point);
    keepBefore(markers: Marker[]): this;
    keepAfter(markers: Marker[]): this;
    markWhile(layerName: LayerName, block: () => unknown, markerOpts: any): this;
    insert(text: string): this;
    insertMarked(text: string, layerName: LayerName, markerOpts: MarkerOptions): this;
    insertPatchBuffer(subPatchBuffer: PatchBuffer, opts: MarkerMapCallback): this;
    apply(): void;
}
export {};
