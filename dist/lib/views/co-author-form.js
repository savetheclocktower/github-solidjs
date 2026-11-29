'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_atom_commands = require('../atom/commands.js');
var lib_models_author = require('../models/author.js');
var lib_helpers = require('../../helpers.js');
require('../atom-environment.js');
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
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class="github-CoAuthorForm native-key-bindings"><label class=github-CoAuthorForm-row><span class=github-CoAuthorForm-label>Name:</span><input type=text placeholder="Co-author name"class="input-text github-CoAuthorForm-name"tabindex=1></label><label class=github-CoAuthorForm-row><span class=github-CoAuthorForm-label>Email:</span><input type=email placeholder=foo@bar.com class="input-text github-CoAuthorForm-email"tabindex=2></label><footer class="github-CoAuthorForm-row has-buttons"><button class="btn github-CancelButton"tabindex=3>Cancel</button><button class="btn btn-primary"tabindex=4>Add Co-Author`);
function CoAuthorForm(rawProps) {
  const props = solid.mergeProps({
    onSubmit: lib_helpers.EMPTY_FUNCTION,
    onCancel: lib_helpers.EMPTY_FUNCTION
  }, rawProps);
  let [name, setName] = solid.createSignal(props.name);
  let [email, setEmail] = solid.createSignal('');
  let [submitDisabled, setSubmitDisabled] = solid.createSignal(true);
  const focusFirstInput = () => {
    requestAnimationFrame(() => nameInputRef?.focus());
  };
  const handleNameChange = event => {
    setName(event.currentTarget?.value);
  };
  const handleEmailChange = event => {
    setEmail(event.target.value);
  };
  const handleCancel = () => {
    props.onCancel();
  };
  const handleConfirm = () => {
    if (!isInputValid()) return;
    props.onSubmit(new lib_models_author.default(email(), name() ?? ''));
  };
  let nameInputRef = undefined;
  let emailInputRef = undefined;
  solid.onMount(() => focusFirstInput());
  const isInputValid = solid.createMemo(() => {
    if (!name()) return false;
    if (!email().includes('@')) return false;
    return true;
  });
  solid.createEffect(() => {
    setSubmitDisabled(!isInputValid());
  });
  return (() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild,
      _el$4 = _el$3.nextSibling,
      _el$5 = _el$2.nextSibling,
      _el$6 = _el$5.firstChild,
      _el$7 = _el$6.nextSibling,
      _el$8 = _el$5.nextSibling,
      _el$9 = _el$8.firstChild,
      _el$0 = _el$9.nextSibling;
    web.insert(_el$, solid.createComponent(lib_atom_commands.default, {
      target: ".github-CoAuthorForm",
      get children() {
        return [solid.createComponent(lib_atom_commands.Command, {
          command: "core:cancel",
          callback: handleCancel
        }), solid.createComponent(lib_atom_commands.Command, {
          command: "core:confirm",
          callback: handleConfirm
        })];
      }
    }), _el$2);
    _el$4.addEventListener("input", handleNameChange);
    var _ref$ = nameInputRef;
    typeof _ref$ === "function" ? web.use(_ref$, _el$4) : nameInputRef = _el$4;
    _el$7.addEventListener("input", handleEmailChange);
    var _ref$2 = emailInputRef;
    typeof _ref$2 === "function" ? web.use(_ref$2, _el$7) : emailInputRef = _el$7;
    _el$9.addEventListener("click", handleCancel);
    _el$0.addEventListener("click", handleConfirm);
    solid.createRenderEffect(() => _el$0.disabled = submitDisabled());
    solid.createRenderEffect(() => _el$4.value = name());
    solid.createRenderEffect(() => _el$7.value = email());
    return _el$;
  })();
}

module.exports = CoAuthorForm;
