'use strict';

var crypto = require('crypto');

/**
 * Scopes whose settings come from the repository itself, including any file
 * its config includes. A repository that arrives as an archive or a copied
 * folder brings these along; everything else (system, global, command line)
 * belongs to the user.
 */
const REPOSITORY_SCOPES = new Set(['local', 'worktree']);
/**
 * Parses the output of `git config --list --show-scope -z`: a NUL-separated
 * sequence of scope, then `key\nvalue` (or a bare `key`).
 */
function parseConfigList(output) {
  const fields = output.split('\0');
  const entries = [];
  for (let i = 0; i + 1 < fields.length; i += 2) {
    const scope = fields[i];
    const field = fields[i + 1];
    const newline = field.indexOf('\n');
    entries.push(newline === -1 ? {
      scope,
      key: field,
      value: null
    } : {
      scope,
      key: field.slice(0, newline),
      value: field.slice(newline + 1)
    });
  }
  return entries;
}
// `core.fsmonitor` is a boolean (Git's built-in monitor, or none) or else
// the path of a hook to run. These are the values Git reads as booleans; a
// bare key (`null`) means `true`.
const BOOLEAN_VALUE = /^(true|false|yes|no|on|off|-?\d+)?$/i;
/**
 * Whether a setting can make Git run a program during the package's routine
 * operations: the ones it runs on its own, without the user asking, like
 * `status` (on every refresh) and `diff` (to show a file's changes).
 *
 * Settings that only take effect when the user asks for something
 * (`core.hooksPath` on commit, `core.sshCommand` and `credential.helper` on
 * fetch and push, `core.editor`, `merge.*.driver`) are left out: the user
 * would run them just the same from the command line, and some are common
 * (Husky, for one, sets `core.hooksPath`), so flagging them would make the
 * prompt routine.
 *
 * Checked against Git 2.43.
 */
function runsCommand({
  key,
  value
}) {
  // Section and variable names are case-insensitive; subsections aren't, but
  // these patterns don't care what a subsection is called.
  const lowerKey = key.toLowerCase();
  if (lowerKey === 'core.fsmonitor') {
    return value !== null && !BOOLEAN_VALUE.test(value);
  }
  return (
    // Clean filters run whenever `status` or `diff` reads a changed file.
    /^filter\..+\.(clean|smudge|process)$/.test(lowerKey) ||
    // Text conversion runs when `diff` shows a file.
    /^diff\..+\.(textconv|command)$/.test(lowerKey) || lowerKey === 'diff.external'
  );
}
/**
 * The repository's own settings that can make Git run a program; see
 * `runsCommand`.
 */
function findCommandConfig(entries) {
  return entries.filter(entry => REPOSITORY_SCOPES.has(entry.scope)).map(({
    key,
    value
  }) => ({
    key,
    value
  })).filter(runsCommand);
}
/**
 * A digest of `entries` that doesn't depend on their order. Trust is recorded
 * against it, so that any change to these settings needs trust again.
 */
function fingerprintCommandConfig(entries) {
  const pairs = entries.map(({
    key,
    value
  }) => [key, value]).sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
  return crypto.createHash('sha256').update(JSON.stringify(pairs)).digest('hex');
}

exports.findCommandConfig = findCommandConfig;
exports.fingerprintCommandConfig = fingerprintCommandConfig;
exports.parseConfigList = parseConfigList;
