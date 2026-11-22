'use strict';

var solid = require('../../solid.js');

function useModelValue(source, get, subscribe) {
  const [value, setValue] = solid.createSignal(solid.untrack(() => get(source())));
  solid.createEffect(solid.on(source, model => {
    setValue(() => get(model));
    const sub = subscribe(model, () => setValue(() => get(model)));
    solid.onCleanup(() => sub.dispose());
  }));
  return value;
}

exports.useModelValue = useModelValue;
