export = URIPattern;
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
 * `atom-github://hostname/exact/path?p0=value&p1=value` contains no
 *   parameters, so it will match _only_ that exact URL, including query
 *   parameters and their values. Extra query parameters or a fragment (`#`)
 *   will cause the match to fail.
 *
 * * `atom-github://hostname/path/{name}/fragment` will match and capture any
 *   second path segment.
 * * `atom-github://hostname/path/one/fragment` will match with
 *   `{name: 'one'}`.
 * * `atom-github://hostname/path/two/fragment` will match with
 *   `{name: 'two'}`.
 * * `atom-github://hostname/path/fragment` will _not_ match.
 *
 * `atom-github://hostname/root/{segments...}` will capture any number of path
 * segments as an array. For example,
 *
 * * `atom-github://hostname/root/foo/bar/baz/` will match with `{segments:
 *   ['foo', 'bar', 'baz']}`.
 * * `atom-github://hostname/root/single` will match with `{segments:
 *   ['single']}`; even a single segment will be matched as an array.
 * * `atom-github://hostname/root/` will match with `{segments: []}`.
 *
 * Query parameters and their values may be captured. Given:
 * `atom-github://hostname?q={value}`:
 *
 * * `atom-github://hostname?q=foo` will match with `{value: 'foo'}`.
 * * `atom-github://hostname?q=one&q=two` will _not_ match.
 *
 * To match multiple query parameters, use a splat parameter. Given:
 * `atom-github://hostname?q={value...}`:
 *
 * * `atom-github://hostname?q=one&q=two` will match with `{value: ['one',
 *   'two']}`.
 * * `atom-github://hostname?q=single` will match with `{value: ['single']}`.
 * * `atom-github://hostname` will match with `{value: []}`.
 *
 * Protocol, username, password, or hostname may also contain capture
 * expressions: `{p}://hostname`, `foo://me:{password}@hostname`.
 */
declare class URIPattern {
    constructor(string: any);
    original: any;
    parts: {
        protocol: ExactPart | CapturePart;
        auth: {
            username: any;
            password: any;
        };
        hostname: ExactPart | CapturePart;
        port: ExactPart | CapturePart;
        pathname: any;
        query: {};
        hash: ExactPart | CapturePart;
    };
    /**
     * Return whether the given string matches the URI pattern.
     */
    matches(string: any): {
        ok(): boolean;
        getURI(): any;
        getParams(): {};
        toString(): string;
    } | URIMatch;
    /** Access the original string used to create this pattern. */
    getOriginal(): any;
    toString(): string;
}
declare namespace URIPattern {
    export { nonURIMatch };
}
/**
 * Pattern component that matches its corresponding segment exactly.
 */
declare class ExactPart {
    constructor(string: any);
    string: any;
    matchesIn(params: any, other: any): boolean;
    matchesEmptyIn(params: any): boolean;
    isSplat(): boolean;
}
/**
 * Pattern component that matches and captures any non-empty corresponding
 * segment within a URI.
 */
declare class CapturePart {
    constructor(name: any, splat: any, prefix: any, suffix: any);
    name: any;
    splat: any;
    prefix: any;
    suffix: any;
    matchesIn(params: any, other: any): boolean;
    matchesEmptyIn(params: any): boolean;
    isSplat(): any;
}
/**
 * Memorialize a successful match between a URI and a `URIPattern`, including
 * any parameters that have been captured.
 */
declare class URIMatch {
    constructor(uri: any, params: any);
    uri: any;
    params: any;
    ok(): boolean;
    getURI(): any;
    getParams(): any;
    toString(): string;
}
declare namespace nonURIMatch {
    function ok(): boolean;
    function getURI(): any;
    function getParams(): {};
    function toString(): string;
}
