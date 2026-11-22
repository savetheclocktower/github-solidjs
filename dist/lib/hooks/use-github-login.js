'use strict';

var solid = require('../../solid.js');
var lib_models_modelObserver = require('../models/model-observer.js');

function useGithubLogin(model, fetchToken) {
  let [token, setToken] = solid.createSignal(null);
  const modelObserver = new lib_models_modelObserver({
    fetchData: fetchToken,
    didUpdate(_, newData) {
      setToken(newData);
    }
  });
  solid.createEffect(solid.on(model, newModel => modelObserver.setActiveModel(newModel)));
  let isValid = () => typeof token() === 'string';
  const refetch = () => modelObserver.refreshModelData();
  return [token, {
    isValid,
    refetch
  }];
}

exports.useGithubLogin = useGithubLogin;
