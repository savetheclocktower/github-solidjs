/**
 * Locate the nearest git working directory above a given starting point,
 * caching results.
 */
export default class WorkdirCache {
    maxSize: number;
    known: Map<string, string | null>;
    constructor(maxSize?: number);
    find(startPath: string): Promise<string | null>;
    invalidate(): void;
    revParse(startPath: string): Promise<string | null>;
}
