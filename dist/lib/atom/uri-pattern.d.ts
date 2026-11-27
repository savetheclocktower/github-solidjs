type Part = ExactPart | CapturePart;
type URIParts = {
    protocol: Part;
    auth: {
        username: Part;
        password: Part;
    };
    hostname: Part;
    port: Part;
    pathname: Part[];
    query: Record<string, Part>;
    hash: Part;
};
type URIParamsRecord = Record<string, string | string[]>;
/**
 * Match and capture parts of a URI, like a specialized dialect of regular
 * expression. This is used by `PaneItem` to describe URIs that should launch
 * specific panes.
 *
 * URI patterns use `{name}` placeholders to match any non-empty path segment
 * or URI part (host, protocol) and capture it as a parameter called "name".
 * Any segment that is not recognized as a parameter will match exactly.
 *
 * Examples:
 *
 * `atomx-github-solidjs://hostname/exact/path?p0=value&p1=value` contains no
 *   parameters, so it will match _only_ that exact URL, including query
 *   parameters and their values. Extra query parameters or a fragment (`#`)
 *   will cause the match to fail. However, it will match URLs for which the
 *   exact same query parameters exist, but in a different order.
 *
 * - `atomx-github-solidjs://hostname/path/{name}/fragment` will match and
 *   capture any second path segment.
 * - `atomx-github-solidjs://hostname/path/one/fragment` will match with
 *   `{name: 'one'}`.
 * - `atomx-github-solidjs://hostname/path/two/fragment` will match with
 *   `{name: 'two'}`.
 * - `atomx-github-solidjs://hostname/path/fragment` will _not_ match.
 *
 * `atomx-github-solidjs://hostname/root/{segments...}` will capture any number
 * of path segments as an array. For example,
 *
 * - `atomx-github-solidjs://hostname/root/foo/bar/baz/` will match with
 *   `{segments: ['foo', 'bar', 'baz']}`.
 * - `atomx-github-solidjs://hostname/root/single` will match with `{segments:
 *   ['single']}`; even a single segment will be matched as an array.
 * - `atomx-github-solidjs://hostname/root/` will match with `{segments: []}`.
 *
 * Query parameters and their values may be captured. Given
 * `atomx-github-solidjs://hostname?q={value}`,
 *
 * - `atomx-github-solidjs://hostname?q=foo` will match with `{value: 'foo'}`;
 * - `atomx-github-solidjs://hostname?q=one&q=two` will _not_ match.
 *
 * To match multiple query parameters, use a splat parameter. Given
 * `atomx-github-solidjs://hostname?q={value...}`,
 *
 * - `atomx-github-solidjs://hostname?q=one&q=two` will match with
 *   `{value: ['one', 'two']}`;
 * - `atomx-github-solidjs://hostname?q=single` will match with
 *   `{value: ['single']}`;
 * - `atomx-github-solidjs://hostname` will match with `{value: []}`.
 *
 * Username, password, or hostname may also contain capture expressions:
 * `foo://{host}`, `foo://me:{password}@hostname`. The protocol may not: WHATWG
 * `URL` requires a scheme to start with a letter, so the constructor throws on
 * a pattern like `{p}://hostname`.
 */
export default class URIPattern {
    original: string;
    parts: URIParts;
    constructor(string?: string);
    /**
     * Return whether the given string matches the URI pattern.
     */
    matches(string: string): MinimalURIMatch;
    /** Access the original string used to create this pattern. */
    getOriginal(): string;
    toString(): string;
}
/**
 * Pattern component that matches its corresponding segment exactly.
 */
declare class ExactPart {
    string: string | null;
    constructor(string: string | null);
    matchesIn(_params: unknown, other: string | null): boolean;
    matchesEmptyIn(_params: unknown): boolean;
    isSplat(): boolean;
}
/**
 * Pattern component that matches and captures any non-empty corresponding
 * segment within a URI.
 */
declare class CapturePart {
    name: string;
    splat: boolean;
    prefix: string;
    suffix: string;
    constructor(name: string, splat: boolean, prefix: string, suffix: string);
    matchesIn(params: URIParamsRecord, other: string | null): boolean;
    matchesEmptyIn(params: URIParamsRecord): boolean;
    isSplat(): boolean;
}
export interface MinimalURIMatch {
    ok(): boolean;
    getURI(): string | undefined;
    getParams(): URIParamsRecord;
    toString(): string;
}
/**
 * Memorialize a successful match between a URI and a `URIPattern`, including
 * any parameters that have been captured.
 */
export declare class URIMatch implements MinimalURIMatch {
    uri: string;
    params: URIParamsRecord;
    pattern: string;
    constructor(uri: string, params: URIParamsRecord, pattern: string);
    ok(): boolean;
    getURI(): string;
    getParams(): URIParamsRecord;
    getPattern(): string;
    toString(): string;
}
/**
 * Singleton object that memorializes an unsuccessful match between a
 * `URIPattern` and an URI. Matches the API of a `URIMatch`, but returns
 * `false` for `ok()` and so on.
 */
export declare const nonURIMatch: {
    ok(): false;
    getURI(): undefined;
    getParams(): {};
    toString(): string;
};
export {};
