import { Disposable, Emitter } from 'atom';
import { JSX } from 'solid-js';
type MarkerItem = {
    name: string;
    start: number;
    execTime: number;
    spawnTime: number;
};
export type MarkerTiming = MarkerItem & {
    end?: number;
};
export type SerializedMarkerData = {
    label: string;
    markers: MarkerItem[];
    end: number | null | undefined;
};
export declare class Marker {
    static deserialize(data: SerializedMarkerData): Marker;
    end?: number | null;
    markers: MarkerItem[];
    label: string;
    didUpdate?: () => void;
    constructor(label: string, didUpdate?: () => void);
    getStart(): number;
    getEnd(): number;
    mark(sectionName: string, start?: number): void;
    finalize(): void;
    getTimings(): MarkerTiming[];
    serialize(): {
        label: string;
        end: number | null | undefined;
        markers: MarkerItem[];
    };
}
declare function GitTimingsViewComponent(): JSX.Element;
type GitTimingsViewGroup = {
    id: number;
    markers: Marker[];
};
declare class GitTimingsView {
    static markers: Marker[] | null;
    static groups: GitTimingsViewGroup[];
    static groupId: number;
    static emitter: Emitter<{
        [key: string]: any;
    }, {}>;
    static lastMarkerTime: number | null;
    static updateTimer: ReturnType<typeof setTimeout> | null;
    static URI_PATTERN: string;
    static buildURI(): string;
    static generateMarker(label: string): Marker;
    static restoreGroup(group: Marker[]): void;
    static scheduleUpdate(immediate?: boolean): void;
    static onDidUpdate(callback: () => unknown): Disposable;
    static View: typeof GitTimingsViewComponent;
}
export default GitTimingsView;
