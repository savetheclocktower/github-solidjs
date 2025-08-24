import {
  FindMarkerOptions,
  Marker,
  MarkerLayer,
  Point,
  PointCompatible,
  Range,
  RangeCompatible,
  TextBuffer
} from 'atom';
import { inspect } from 'util';

const LAYER_NAMES = Object.freeze([
  'unchanged',
  'addition',
  'deletion',
  'nonewline',
  'hunk',
  'patch'
] as const);

export type LayerName = (typeof LAYER_NAMES)[number];

type MarkerOptions = Parameters<MarkerLayer['markRange']>[1] &
  Record<string, unknown>;

type MarkerOptionsWithCallback = MarkerOptions & {
  callback?: (newMarker: Marker) => unknown;
};

export default class PatchBuffer {
  buffer: TextBuffer;
  layers: Record<LayerName, MarkerLayer>;

  constructor() {
    this.buffer = new TextBuffer();
    this.buffer.retain();

    this.layers = LAYER_NAMES.reduce<Partial<Record<LayerName, MarkerLayer>>>(
      (map, layerName) => {
        map[layerName] = this.buffer.addMarkerLayer();
        return map;
      },
      {}
    ) as Record<LayerName, MarkerLayer>;
  }

  getBuffer() {
    return this.buffer;
  }

  getInsertionPoint() {
    return this.buffer.getEndPosition();
  }

  getLayer(layerName: LayerName) {
    if (!LAYER_NAMES.includes(layerName)) {
      throw new Error('Unrecognized layer name');
    }
    return this.layers[layerName];
  }

  findMarkers(layerName: LayerName, params: FindMarkerOptions) {
    return this.layers[layerName].findMarkers(params);
  }

  findAllMarkers(params: FindMarkerOptions) {
    return LAYER_NAMES.reduce<Marker[]>((arr, layerName) => {
      arr.push(...this.findMarkers(layerName, params));
      return arr;
    }, []);
  }

  markPosition(
    layerName: LayerName,
    position: PointCompatible,
    options: Parameters<MarkerLayer['markPosition']>[1]
  ) {
    return this.layers[layerName].markPosition(position, options);
  }

  markRange(
    layerName: LayerName,
    range: RangeCompatible,
    options: Parameters<MarkerLayer['markRange']>[1]
  ) {
    return this.layers[layerName].markRange(range, options);
  }

  clearAllLayers() {
    for (const layerName of LAYER_NAMES) {
      this.layers[layerName].clear();
    }
  }

  createInserterAt(insertionPoint: PointCompatible) {
    return new Inserter(this, Point.fromObject(insertionPoint));
  }

  createInserterAtEnd() {
    return this.createInserterAt(this.getInsertionPoint());
  }

  createSubBuffer(
    rangeLike: RangeCompatible,
    options: { exclude?: Set<Marker> } = {}
  ) {
    const opts = {
      exclude: new Set(),
      ...options
    };

    const range = Range.fromObject(rangeLike);
    const baseOffset = range.start.negate();
    const includedMarkersByLayer = LAYER_NAMES.reduce<
      Partial<Record<LayerName, Marker[]>>
    >((map, layerName) => {
      map[layerName] = this.layers[layerName]
        .findMarkers({ intersectsRange: range })
        .filter((m) => !opts.exclude.has(m));
      return map;
    }, {}) as Record<LayerName, Marker[]>;
    const markerMap = new Map();

    const subBuffer = new PatchBuffer();
    subBuffer.getBuffer().setText(this.buffer.getTextInRange(range));

    for (const layerName of LAYER_NAMES) {
      for (const oldMarker of includedMarkersByLayer[layerName]) {
        const oldRange = oldMarker.getRange();

        const clippedStart = oldRange.start.isLessThanOrEqual(range.start)
          ? range.start
          : oldRange.start;
        const clippedEnd = oldRange.end.isGreaterThanOrEqual(range.end)
          ? range.end
          : oldRange.end;

        // Exclude non-empty markers that intersect *only* at the range start or end
        if (
          clippedStart.isEqual(clippedEnd) &&
          !oldRange.start.isEqual(oldRange.end)
        ) {
          continue;
        }

        const startOffset: Point | [number, number] =
          clippedStart.row === range.start.row
            ? baseOffset
            : [baseOffset.row, 0];
        const endOffset: Point | [number, number] =
          clippedEnd.row === range.start.row ? baseOffset : [baseOffset.row, 0];

        const newMarker = subBuffer.markRange(
          layerName,
          [
            clippedStart.translate(startOffset),
            clippedEnd.translate(endOffset)
          ],
          oldMarker.getProperties()
        );
        markerMap.set(oldMarker, newMarker);
      }
    }

    return { patchBuffer: subBuffer, markerMap };
  }

  extractPatchBuffer(rangeLike: RangeCompatible, options = {}) {
    const { patchBuffer: subBuffer, markerMap } = this.createSubBuffer(
      rangeLike,
      options
    );

    for (const oldMarker of markerMap.keys()) {
      oldMarker.destroy();
    }

    this.buffer.setTextInRange(rangeLike, '');
    return { patchBuffer: subBuffer, markerMap };
  }

  deleteLastNewline() {
    if (this.buffer.getLastLine() === '') {
      this.buffer.deleteRow(this.buffer.getLastRow());
    }

    return this;
  }

  adopt(original: PatchBuffer) {
    this.clearAllLayers();
    this.buffer.setText(original.getBuffer().getText());

    const markerMap = new Map();
    for (const layerName of LAYER_NAMES) {
      for (const originalMarker of original.getLayer(layerName).getMarkers()) {
        const newMarker = this.markRange(
          layerName,
          originalMarker.getRange(),
          originalMarker.getProperties()
        );
        markerMap.set(originalMarker, newMarker);
      }
    }
    return markerMap;
  }

  inspect(opts = {}) {
    const options = {
      layerNames: LAYER_NAMES,
      ...opts
    };

    let inspectString = '';

    const increasingMarkers = [];
    for (const layerName of options.layerNames) {
      for (const marker of this.findMarkers(layerName, {})) {
        increasingMarkers.push({
          layerName,
          point: marker.getRange().start,
          start: true,
          id: marker.id
        });
        increasingMarkers.push({
          layerName,
          point: marker.getRange().end,
          end: true,
          id: marker.id
        });
      }
    }
    increasingMarkers.sort((a, b) => {
      const cmp = a.point.compare(b.point);
      if (cmp !== 0) {
        return cmp;
      } else if (a.start && b.start) {
        return 0;
      } else if (a.start && !b.start) {
        return -1;
      } else if (!a.start && b.start) {
        return 1;
      } else {
        return 0;
      }
    });

    let inspectPoint = Point.fromObject([0, 0]);
    for (const marker of increasingMarkers) {
      if (!marker.point.isEqual(inspectPoint)) {
        inspectString +=
          inspect(this.buffer.getTextInRange([inspectPoint, marker.point])) +
          '\n';
      }

      if (marker.start) {
        inspectString += `  start ${marker.layerName}@${marker.id}\n`;
      } else if (marker.end) {
        inspectString += `  end ${marker.layerName}@${marker.id}\n`;
      }

      inspectPoint = marker.point;
    }

    return inspectString;
  }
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

class Inserter {
  patchBuffer: PatchBuffer;
  insertionPoint: Point;
  startPoint: Point;

  markerBlueprints: MarkerBlueprint[];
  markerMapCallbacks: MarkerMapCallback[];

  markersBefore = new Set<Marker>();
  markersAfter = new Set<Marker>();

  constructor(patchBuffer: PatchBuffer, insertionPoint: Point) {
    const clipped = patchBuffer.getBuffer().clipPosition(insertionPoint);

    this.patchBuffer = patchBuffer;
    this.startPoint = clipped.copy();
    this.insertionPoint = clipped.copy();
    this.markerBlueprints = [];
    this.markerMapCallbacks = [];

    this.markersBefore = new Set();
    this.markersAfter = new Set();
  }

  keepBefore(markers: Marker[]) {
    for (const marker of markers) {
      if (marker.getRange().end.isEqual(this.startPoint)) {
        this.markersBefore.add(marker);
      }
    }
    return this;
  }

  keepAfter(markers: Marker[]) {
    for (const marker of markers) {
      if (marker.getRange().start.isEqual(this.startPoint)) {
        this.markersAfter.add(marker);
      }
    }
    return this;
  }

  markWhile(
    layerName: LayerName,
    block: () => unknown,
    markerOpts: MarkerOptions
  ) {
    const start = this.insertionPoint.copy();
    block();
    const end = this.insertionPoint.copy();
    this.markerBlueprints.push({
      layerName,
      range: new Range(start, end),
      markerOpts
    });
    return this;
  }

  insert(text: string) {
    const insertedRange = this.patchBuffer
      .getBuffer()
      .insert(this.insertionPoint, text);
    this.insertionPoint = insertedRange.end;
    return this;
  }

  insertMarked(text: string, layerName: LayerName, markerOpts: MarkerOptions) {
    return this.markWhile(layerName, () => this.insert(text), markerOpts);
  }

  insertPatchBuffer(subPatchBuffer: PatchBuffer, opts: MarkerMapCallback) {
    const baseOffset = this.insertionPoint.copy();
    this.insert(subPatchBuffer.getBuffer().getText());

    const subMarkerMap = new Map<Marker, Marker>();
    for (const layerName of LAYER_NAMES) {
      for (const oldMarker of subPatchBuffer.findMarkers(layerName, {})) {
        const startOffset: Point | [number, number] =
          oldMarker.getRange().start.row === 0
            ? baseOffset
            : [baseOffset.row, 0];
        const endOffset: Point | [number, number] =
          oldMarker.getRange().end.row === 0 ? baseOffset : [baseOffset.row, 0];

        const range = oldMarker.getRange().translate(startOffset, endOffset);
        const markerOpts: MarkerOptions = {
          ...oldMarker.getProperties(),
          callback: (newMarker: Marker) => {
            subMarkerMap.set(oldMarker, newMarker);
          }
        };
        this.markerBlueprints.push({
          layerName,
          range,
          markerOpts
        });
      }
    }

    this.markerMapCallbacks.push({
      markerMap: subMarkerMap,
      callback: opts.callback
    });

    return this;
  }

  apply() {
    for (const { layerName, range, markerOpts } of this.markerBlueprints) {
      const callback = markerOpts.callback;
      delete markerOpts.callback;

      const marker = this.patchBuffer.markRange(layerName, range, markerOpts);
      if (callback) {
        callback(marker);
      }
    }

    for (const { markerMap, callback } of this.markerMapCallbacks) {
      if (!markerMap) continue;
      callback?.(markerMap);
    }

    for (const beforeMarker of this.markersBefore) {
      const isEmpty = beforeMarker.getRange().isEmpty();

      if (!beforeMarker.isReversed()) {
        beforeMarker.setHeadPosition(this.startPoint);
        if (isEmpty) {
          beforeMarker.setTailPosition(this.startPoint);
        }
      } else {
        beforeMarker.setTailPosition(this.startPoint);
        if (isEmpty) {
          beforeMarker.setHeadPosition(this.startPoint);
        }
      }
    }

    for (const afterMarker of this.markersAfter) {
      const isEmpty = afterMarker.getRange().isEmpty();

      if (!afterMarker.isReversed()) {
        afterMarker.setTailPosition(this.insertionPoint);
        if (isEmpty) {
          afterMarker.setHeadPosition(this.insertionPoint);
        }
      } else {
        afterMarker.setHeadPosition(this.insertionPoint);
        if (isEmpty) {
          afterMarker.setTailPosition(this.insertionPoint);
        }
      }
    }
  }
}
