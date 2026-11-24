// The package's name and settings, derived from `package.json` at build time.
//
// Use these instead of writing the package name into strings, so that the
// package can be renamed by changing only `package.json`.

import packageJson from '../package.json';

/** This package's name, as declared in `package.json`. */
export const PACKAGE_NAME = packageJson.name;

/** The names of this package's settings, as declared in its `configSchema`. */
export type PackageConfigKey = keyof typeof packageJson.configSchema;

/**
 * Converts the name of one of this package's settings into a full key path
 * for use with `atom.config`:
 *
 *   config.get(configKey('excludedUsers'))
 *   // → config.get('github-solidjs.excludedUsers')
 *
 * Misspelled or undeclared setting names are a type error.
 */
export function configKey(key: PackageConfigKey) {
  return `${PACKAGE_NAME}.${key}`;
}

/**
 * Converts a bare command name into one of this package's commands:
 *
 *   commandName('resolve-as-ours')
 *   // → 'github-solidjs:resolve-as-ours'
 *
 * Commands share one global namespace, so the prefix keeps them from colliding
 * with the original `github` package's commands.
 */
export function commandName(name: string) {
  return `${PACKAGE_NAME}:${name}`;
}

/**
 * The gutter that shows review-comment icons. Gutter names are per editor and
 * shared by every package, so this one is prefixed with the package's name.
 */
export const COMMENT_ICON_GUTTER = `${PACKAGE_NAME}-comment-icon`;
