/** A config setting as `git config --list --show-scope -z` reports it. */
export interface ConfigEntry {
    scope: string;
    key: string;
    /** `null` for a key with no `=` (which Git reads as boolean `true`). */
    value: string | null;
}
/** A repository setting that can make Git run a program. */
export interface CommandConfigEntry {
    key: string;
    value: string | null;
}
/**
 * Parses the output of `git config --list --show-scope -z`: a NUL-separated
 * sequence of scope, then `key\nvalue` (or a bare `key`).
 */
export declare function parseConfigList(output: string): ConfigEntry[];
/**
 * The repository's own settings that can make Git run a program; see
 * `runsCommand`.
 */
export declare function findCommandConfig(entries: ConfigEntry[]): CommandConfigEntry[];
/**
 * A digest of `entries` that doesn't depend on their order. Trust is recorded
 * against it, so that any change to these settings needs trust again.
 */
export declare function fingerprintCommandConfig(entries: CommandConfigEntry[]): string;
