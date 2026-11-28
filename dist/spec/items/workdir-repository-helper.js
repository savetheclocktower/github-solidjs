'use strict';

var lib_hooks_useWorkdirRepository = require('../../lib/hooks/use-workdir-repository.js');
var spec_render = require('../render.js');
require('../../lib/hooks/use-model-value.js');
require('../../solid.js');
require('../../index5.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../index3.js');
require('../../lib/atom-environment.js');

/**
 * Renders the lookup that each item's view uses to find its repository
 * (`useWorkdirRepository` with the item's working directory), and returns it.
 */
function lookUpRepository(pool, workdir) {
  let repository;
  spec_render.renderWithPulsar(() => {
    repository = lib_hooks_useWorkdirRepository.useWorkdirRepository(() => pool, () => workdir);
    return null;
  });
  return repository;
}

exports.lookUpRepository = lookUpRepository;
