'use strict';

var name = "github-solidjs";
var deserializers = {
	"github-solidjs:GitDockItem": "createDockItemStub",
	"github-solidjs:GithubDockItem": "createDockItemStub",
	"github-solidjs:PaneItem": "createPaneItem"
};
var metadata = {
	name: name,
	deserializers: deserializers
};

// The package's name and settings, derived from `package.json` at build time.
//
// Use these instead of writing the package name into strings, so that the
// package can be renamed by changing only `package.json`.
/** This package's name, as declared in `package.json`. */
const PACKAGE_NAME = metadata.name;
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
/**
 * Converts a bare command name into one of this package's commands:
 *
 *   commandName('resolve-as-ours')
 *   // → 'github-solidjs:resolve-as-ours'
 *
 * Commands share one global namespace, so the prefix keeps them from colliding
 * with the original `github` package's commands.
 */
function commandName(name) {
  return `${PACKAGE_NAME}:${name}`;
}
/**
 * The gutter that shows review-comment icons. Gutter names are per editor and
 * shared by every package, so this one is prefixed with the package's name.
 */
const COMMENT_ICON_GUTTER = `${PACKAGE_NAME}-comment-icon`;

exports.COMMENT_ICON_GUTTER = COMMENT_ICON_GUTTER;
exports.PACKAGE_NAME = PACKAGE_NAME;
exports.commandName = commandName;
exports.configKey = configKey;
exports.metadata = metadata;
