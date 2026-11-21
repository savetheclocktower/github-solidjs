'use strict';

var name = "github-solidjs";
var packageJson = {
	name: name};

// The package's name and settings, derived from `package.json` at build time.
//
// Use these instead of writing the package name into strings, so that the
// package can be renamed by changing only `package.json`.
/** This package's name, as declared in `package.json`. */
const PACKAGE_NAME = packageJson.name;
/**
 * Converts the name of one of this package's settings into a full key path
 * for use with `atom.config`:
 *
 *   config.get(configKey('excludedUsers'))
 *   // → config.get('github-solidjs.excludedUsers')
 *
 * Misspelled or undeclared setting names are a type error.
 */
function configKey(key) {
  return `${PACKAGE_NAME}.${key}`;
}

exports.PACKAGE_NAME = PACKAGE_NAME;
exports.configKey = configKey;
