'use strict';

var atom = require('atom');
var solid = require('../../solid-z-Hc6QoT.js');

function useConfig(config, keyPath) {
  let [currentValue, setCurrentValue] = solid.createSignal(config.get(keyPath));
  let sub = new atom.Disposable();
  solid.createEffect(solid.on(() => keyPath, keyPath => {
    sub.dispose();
    setCurrentValue(config.get(keyPath));
    sub = config.onDidChange(({
      newValue
    }) => setCurrentValue(newValue));
  }));
  solid.onCleanup(() => sub.dispose());
  return currentValue;
}

exports.useConfig = useConfig;
