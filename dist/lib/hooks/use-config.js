'use strict';

var lib_atomEnvironment = require('../atom-environment.js');
var lib_hooks_useModelValue = require('./use-model-value.js');
require('../../solid.js');

function useConfig(keyPath) {
  const {
    config
  } = lib_atomEnvironment.useAtom();
  return lib_hooks_useModelValue.useModelValue(() => config, c => c.get(keyPath), (c, callback) => c.onDidChange(keyPath, callback));
}

exports.useConfig = useConfig;
