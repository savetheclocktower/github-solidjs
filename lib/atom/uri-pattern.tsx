import { URL } from 'url';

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

type URIPartsWhoseValuesAreParts = {
  [K in keyof URIParts as URIParts[K] extends Part ? K : never]: URIParts[K];
};

const DIRECT_MATCH_PARTS: Array<keyof URIPartsWhoseValuesAreParts> = [
  'protocol',
  'hostname',
  'port',
  'hash'
];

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

  constructor(string = '') {
    this.original = string;
    try {
      const parsed = new URL(dashEscape(string));

      let searchParams = parsed.searchParams;

      let query: Record<string, Part> = {};
      for (let [key, value] of searchParams) {
        query[key] = asPart(value);
      }

      this.parts = {
        protocol: asPart(parsed.protocol, '', ':'),
        auth: {
          username: asPart(parsed.username),
          password: asPart(parsed.password)
        },
        // auth: splitAuth(parsed.auth, asPart),
        hostname: asPart(parsed.hostname),
        port: asPart(parsed.port),
        pathname: (parsed.pathname || '')
          .split('/')
          .slice(1)
          .map((segment) => asPart(segment)),
        query,
        hash: asPart(parsed.hash, '#', '')
      };
    } catch (err) {
      console.error('Invalid URL:', string, dashEscape(string));
      console.error(err);
      throw err;
    }
  }

  /**
   * Return whether the given string matches the URI pattern.
   */
  matches(string: string): MinimalURIMatch {
    if (string === undefined || string === null || !URL.canParse(string)) {
      return nonURIMatch;
    }

    try {
      // const other = url.parse(string, true);
      const other = new URL(string);
      const params: URIParamsRecord = {};

      // Direct matches.
      for (const attr of DIRECT_MATCH_PARTS) {
        if (!this.parts[attr].matchesIn(params, other[attr])) {
          return nonURIMatch;
        }
      }

      // auth
      // const auth = splitAuth(other.auth);

      if (!this.parts.auth.username.matchesIn(params, other.username)) {
        return nonURIMatch;
      }
      if (!this.parts.auth.password.matchesIn(params, other.password)) {
        return nonURIMatch;
      }

      // pathname
      const pathParts = (other.pathname || '')
        .split('/')
        .filter((p) => p.length > 0);
      let mineInd = 0;
      let yoursInd = 0;
      while (
        mineInd < this.parts.pathname.length &&
        yoursInd < pathParts.length
      ) {
        const mine = this.parts.pathname[mineInd];
        const yours = pathParts[yoursInd];

        if (!mine.matchesIn(params, yours)) {
          return nonURIMatch;
        } else {
          if (!mine.isSplat()) {
            mineInd++;
          }
          yoursInd++;
        }
      }

      while (mineInd < this.parts.pathname.length) {
        const part = this.parts.pathname[mineInd];
        if (!part.matchesEmptyIn(params)) {
          return nonURIMatch;
        }
        mineInd++;
      }

      if (yoursInd !== pathParts.length) {
        return nonURIMatch;
      }

      // Ensure the query string is equivalent to what is expected. This accounts
      // for possible differences in order of query string parameters.
      const remaining = new Set(Object.keys(this.parts.query));
      for (const [key, value] of other.searchParams) {
        const yours = value;
        remaining.delete(key);

        const mine = this.parts.query[key];
        if (mine === undefined) {
          // A certain query parameter is present in mine, but not in yours.
          return nonURIMatch;
        }

        const allYours = Array.isArray(yours) ? yours : [yours];

        for (const each of allYours) {
          if (!mine.matchesIn(params, each ?? null)) {
            // A certain query parameter is present in yours, but not in mine —
            // or the values disagree.
            return nonURIMatch;
          }
        }
      }

      for (const k of remaining) {
        // These are query string keys that are present in ours but not present
        // in theirs. This is permissible only when each such key has an empty
        // value.
        const part = this.parts.query[k];
        if (!part.matchesEmptyIn(params)) {
          return nonURIMatch;
        }
      }

      return new URIMatch(string, params, this.original);
    } catch (error) {
      console.error('Invalid URL', JSON.stringify(string));
      console.error(error);
      return nonURIMatch;
    }
  }

  /** Access the original string used to create this pattern. */
  getOriginal() {
    return this.original;
  }

  toString() {
    return `<URIPattern ${this.original}>`;
  }
}

/**
 * Pattern component that matches its corresponding segment exactly.
 */
class ExactPart {
  string: string | null;

  constructor(string: string | null) {
    this.string = string;
  }

  matchesIn(_params: unknown, other: string | null) {
    return other === this.string;
  }

  matchesEmptyIn(_params: unknown) {
    return false;
  }

  isSplat() {
    return false;
  }
}

/**
 * Pattern component that matches and captures any non-empty corresponding
 * segment within a URI.
 */
class CapturePart {
  name: string;
  splat: boolean;
  prefix: string;
  suffix: string;

  constructor(name: string, splat: boolean, prefix: string, suffix: string) {
    this.name = name;
    this.splat = splat;
    this.prefix = prefix;
    this.suffix = suffix;
  }

  matchesIn(params: URIParamsRecord, other: string | null) {
    if (other === null) return false;
    if (this.prefix.length > 0 && other.startsWith(this.prefix)) {
      other = other.slice(this.prefix.length);
    }
    if (this.suffix.length > 0 && other.endsWith(this.suffix)) {
      other = other.slice(0, -this.suffix.length);
    }

    other = decodeURIComponent(other);

    if (this.name.length > 0) {
      if (this.splat) {
        if (params[this.name] === undefined) {
          params[this.name] = [other];
        } else {
          (params[this.name] as string[]).push(other);
        }
      } else {
        if (params[this.name] !== undefined) {
          return false;
        }
        params[this.name] = other;
      }
    }
    return true;
  }

  matchesEmptyIn(params: URIParamsRecord) {
    if (this.splat) {
      if (params[this.name] === undefined) {
        params[this.name] = [];
      }
      return true;
    }

    return false;
  }

  isSplat() {
    return this.splat;
  }
}

/**
 * Including `{}` characters in certain URI components (hostname, protocol)
 * causes `url.parse()` to lump everything into the `pathname`. Escape brackets
 * from a pattern with `-a` and `-z`, and literal dashes with `--`.
 */
function dashEscape(raw: string) {
  return raw.replace(/[{}-]/g, (ch) => {
    if (ch === '{') {
      return '-a';
    } else if (ch === '}') {
      return '-z';
    } else {
      return '--';
    }
  });
}

/**
 * Reverse the escaping performed by `dashEscape` by un-doubling `-`
 * characters.
 */
function dashUnescape(escaped: string) {
  return escaped.replace(/--/g, '-');
}

/**
 * Parse a URI pattern component as either an `ExactPart` or a `CapturePart`.
 *
 * Recognize captures ending with `...` as splat captures that can consume zero
 * or more components.
 */
function asPart(patternSegment: string | null, prefix = '', suffix = '') {
  if (patternSegment === null) {
    return new ExactPart(null);
  }

  let subPattern = patternSegment;
  if (prefix.length > 0 && subPattern.startsWith(prefix)) {
    subPattern = subPattern.slice(prefix.length);
  }
  if (suffix.length > 0 && subPattern.endsWith(suffix)) {
    subPattern = subPattern.slice(0, -suffix.length);
  }

  if (subPattern.startsWith('-a') && subPattern.endsWith('-z')) {
    const splat = subPattern.endsWith('...-z');
    if (splat) {
      subPattern = subPattern.slice(2, -5);
    } else {
      subPattern = subPattern.slice(2, -2);
    }

    return new CapturePart(dashUnescape(subPattern), splat, prefix, suffix);
  } else {
    return new ExactPart(dashUnescape(patternSegment));
  }
}

// /**
//  * Split the `.auth` field into username and password subcomponent.
//  */
// function splitAuth(auth, fn = (x) => x) {
//   if (auth === null) {
//     return { username: fn(null), password: fn(null) };
//   }
//
//   const ind = auth.indexOf(':');
//   return ind !== -1
//     ? { username: fn(auth.slice(0, ind)), password: fn(auth.slice(ind + 1)) }
//     : { username: fn(auth), password: fn(null) };
// }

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
export class URIMatch implements MinimalURIMatch {
  uri: string;
  params: URIParamsRecord;
  pattern: string;

  constructor(uri: string, params: URIParamsRecord, pattern: string) {
    this.uri = uri;
    this.params = params;
    this.pattern = pattern;
  }

  ok() {
    return true;
  }

  getURI() {
    return this.uri;
  }

  getParams() {
    return this.params;
  }

  getPattern() {
    return this.pattern;
  }

  toString() {
    let s = '<URIMatch ok';
    for (const k in this.params) {
      s += ` ${k}="${this.params[k]}"`;
    }
    s += '>';
    return s;
  }
}

/**
 * Singleton object that memorializes an unsuccessful match between a
 * `URIPattern` and an URI. Matches the API of a `URIMatch`, but returns
 * `false` for `ok()` and so on.
 */
export const nonURIMatch = {
  ok() {
    return false;
  },

  getURI() {
    return undefined;
  },

  getParams() {
    return {};
  },

  toString() {
    return '<nonURIMatch>';
  }
} satisfies MinimalURIMatch;
