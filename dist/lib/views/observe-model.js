'use strict';

var solid = require('../../solid-z-Hc6QoT.js');
var lib_models_modelObserver = require('../models/model-observer.js');

function ObserveModel(rawProps) {
  const props = solid.mergeProps({
    fetchParams: []
  }, rawProps);
  const [data, setData] = solid.createSignal(null);
  let mounted = false;
  const fetchData = model => {
    return props.fetchData(model, ...props.fetchParams);
  };
  const didUpdate = () => {
    if (mounted) {
      let data = observer.getActiveModelData();
      // TODO: Why are the types awful here?
      setData(_ => data);
    }
  };
  solid.onMount(() => mounted = true);
  const observer = new lib_models_modelObserver({
    fetchData,
    didUpdate
  });
  // Single child to `ObserveModel` must be a function.
  return props.children(data);
}

module.exports = ObserveModel;
