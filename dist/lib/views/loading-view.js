'use strict';

var web = require('../../web.js');
require('../../solid.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class=github-Loader><span class=github-Spinner>`);
function LoadingView() {
  return _tmpl$();
}

module.exports = LoadingView;
