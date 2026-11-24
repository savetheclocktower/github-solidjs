'use strict';

var lib_hooks_useModelValue = require('./use-model-value.js');
require('../../solid.js');

/**
 * The repository for a working directory, kept current as the pool gains or
 * loses contexts. Restored pane items mount before the package has populated
 * the pool, so a one-time lookup would be stuck on the absent repository.
 */
function useWorkdirRepository(pool, workdir) {
  return lib_hooks_useModelValue.useModelValue(pool, p => p.getContext(workdir()).getRepository(), (p, onChange) => p.onDidChangePoolContexts(onChange));
}

exports.useWorkdirRepository = useWorkdirRepository;
