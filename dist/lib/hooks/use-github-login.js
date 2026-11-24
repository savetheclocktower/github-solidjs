'use strict';

var lib_hooks_useModelValue = require('./use-model-value.js');
require('../../solid.js');

function useGithubLogin(model, fetchToken) {
  const [rawToken, {
    refetch
  }] = lib_hooks_useModelValue.useModelResource(model, fetchToken);
  const token = () => rawToken() ?? null;
  let isValid = () => typeof token() === 'string';
  return [token, {
    isValid,
    refetch
  }];
}

exports.useGithubLogin = useGithubLogin;
