/** A git repository's hash algorithm, as `git init --object-format` names it. */
export type ObjectFormat = 'sha1' | 'sha256';
export declare const OBJECT_FORMATS: readonly ObjectFormat[];
export declare function isObjectFormat(value: unknown): value is ObjectFormat;
/**
 * The hash algorithm a bare `git init` would use: `GIT_DEFAULT_HASH` if set,
 * otherwise the `init.defaultObjectFormat` config setting, otherwise SHA-1.
 * (Git gives the environment variable precedence over the setting.)
 */
export declare function getDefaultObjectFormat(): Promise<ObjectFormat>;
