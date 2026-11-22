'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_helpers = require('../../helpers.js');
var lib_shared_keytarStrategy = require('../shared/keytar-strategy.js');
require('atom');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('child_process');

var _tmpl$ = /*#__PURE__*/web.template(`<div class=initialize-repo-description><span>Log in to GitHub to access PR information and more!`),
  _tmpl$2 = /*#__PURE__*/web.template(`<span>Hint: Entered token has insufficient scopes. Update the scopes on your token and try again. See Dev Tools console for details.`),
  _tmpl$3 = /*#__PURE__*/web.template(`<form class=github-GithubLoginView-Subview><div class="github-GitHub-LargeIcon icon icon-mark-github"></div><h1>Enter Token</h1><ol><li>Visit <a href="https://github.com/settings/tokens/new?scopes=repo,workflow,user:email,read:org&amp;description=Pulsar%20github%20package">github.com/settings/tokens</a> to generate a new Personal Access Token (classic).<sup><a href=https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/creating-a-personal-access-token#creating-a-personal-access-token-classic>[docs]</a></sup></li><li>Ensure it has the following permissions: <code>repo</code>, <code>workflow</code>, <code>read:org</code>, and <code>user:email</code>.</li><li>Enter the token below:</li></ol><input type=text class="input-text native-key-bindings"placeholder="Enter your token..."><ul><li><button type=button class="btn icon icon-remove-close">Cancel</button></li><li><button type=submit class="btn btn-primary icon icon-check">Login`),
  _tmpl$4 = /*#__PURE__*/web.template(`<div class=github-GithubLoginView-Subview><div class="github-GitHub-LargeIcon icon icon-mark-github"></div><h1>Log in to GitHub</h1><button class="btn btn-primary icon icon-octoface">Login`);
const DEFAULT_CONTENT = _tmpl$();
function GithubLoginView(rawProps) {
  const props = solid.mergeProps({
    children: DEFAULT_CONTENT,
    onLogin: _token => {},
    tokenStatus: Symbol()
  }, rawProps);
  const [token, setToken] = solid.createSignal('');
  const [isLoggingIn, setIsLoggingIn] = solid.createSignal(false);
  const handleSubmitToken = () => props.onLogin(token());
  const handleTokenChange = event => {
    if (!lib_helpers.eventHasTargetValue(event)) return;
    setToken(event.target.value);
  };
  const handleLoginClick = () => setIsLoggingIn(true);
  const handleCancelTokenClick = event => {
    event.preventDefault();
    setIsLoggingIn(false);
  };
  const handleSubmitTokenClick = event => {
    event.preventDefault();
    handleSubmitToken();
  };
  return solid.createComponent(solid.Switch, {
    get children() {
      return [solid.createComponent(solid.Match, {
        get when() {
          return isLoggingIn();
        },
        get children() {
          var _el$2 = _tmpl$3(),
            _el$3 = _el$2.firstChild,
            _el$4 = _el$3.nextSibling,
            _el$5 = _el$4.nextSibling,
            _el$7 = _el$5.nextSibling,
            _el$8 = _el$7.nextSibling,
            _el$9 = _el$8.firstChild,
            _el$0 = _el$9.firstChild,
            _el$1 = _el$9.nextSibling,
            _el$10 = _el$1.firstChild;
          _el$2.addEventListener("submit", handleSubmitToken);
          web.insert(_el$2, solid.createComponent(solid.Show, {
            get when() {
              return props.tokenStatus === lib_shared_keytarStrategy.INSUFFICIENT;
            },
            get children() {
              return _tmpl$2();
            }
          }), _el$7);
          _el$7.addEventListener("change", handleTokenChange);
          _el$0.$$click = handleCancelTokenClick;
          _el$10.$$click = handleSubmitTokenClick;
          solid.createRenderEffect(() => _el$7.value = token());
          return _el$2;
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return !isLoggingIn();
        },
        get children() {
          var _el$11 = _tmpl$4(),
            _el$12 = _el$11.firstChild,
            _el$13 = _el$12.nextSibling,
            _el$14 = _el$13.nextSibling;
          web.insert(_el$11, () => props.children, _el$14);
          _el$14.$$click = handleLoginClick;
          return _el$11;
        }
      })];
    }
  });
}
web.delegateEvents(["click"]);

module.exports = GithubLoginView;
