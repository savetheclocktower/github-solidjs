'use strict';

var web = require('../../web.js');
var index = require('../../index4.js');
var solid = require('../../solid.js');
var lib_gitPromptServer = require('../../worker-manager.js');
var lib_atom_commands = require('../atom/commands.js');
require('../../_commonjsHelpers.js');
require('atom');
require('electron');
require('../../event-kit.js');
require('path');
require('querystring');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../atom/pane-item.js');
require('../items/stub-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../../index2.js');
require('../models/model-observer.js');
require('../models/patch/patch-buffer.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-diff');
require('what-the-status');
require('../async-queue.js');
require('net');
require('../models/author.js');
require('../models/patch/file.js');
require('../models/branch.js');
require('../../console.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/operation-states.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../atom/octicon.js');
require('../atom/button.js');
require('./file-patch-meta-view.js');
require('../atom/keystroke.js');
require('./loading-view.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<option value=detached>`),
  _tmpl$3 = /*#__PURE__*/web.template(`<select>`),
  _tmpl$4 = /*#__PURE__*/web.template(`<option>`),
  _tmpl$5 = /*#__PURE__*/web.template(`<div class=github-BranchMenuView><div class=github-BranchMenuView-selector><span></span><button type=button class="github-BranchMenuView-item github-BranchMenuView-button btn">New Branch`);
const NULL_FUNCTION = () => null;
function BranchMenuView(rawProps) {
  const props = solid.mergeProps({
    loadingComponent: NULL_FUNCTION,
    emptyComponent: NULL_FUNCTION,
    moreComponent: NULL_FUNCTION,
    reviewsButton: NULL_FUNCTION,
    onClickItem: lib_gitPromptServer.EMPTY_FUNCTION
  }, rawProps);
  let [createNew, setCreateNew] = solid.createSignal(false);
  let [checkedOutBranch, setCheckedOutBranch] = solid.createSignal(null);
  const didSelectItem = async event => {
    if (!lib_gitPromptServer.eventHasTargetValue(event)) return;
    let branchName = event.target.value;
    await checkout(branchName);
  };
  const createBranch = async () => {
    if (!refEditorElement) return;
    if (createNew()) {
      let branchName = refEditorElement.getModel().getText().trim();
      await checkout(branchName, {
        createNew: true
      });
    } else {
      // TODO: Weird magic with promises
      // await new Promise((resolve) => {
      //   setCreateNew(true);
      // })
      setCreateNew(true);
      // TODO: Schedule focus
    }
  };
  const checkout = async (branchName, options = {}) => {
    if (!refEditorElement) return;
    refEditorElement.classList.remove('is-focused');
    // TODO: Weird promise magic
    setCheckedOutBranch(branchName);
    try {
      await props.checkout(branchName, options);
      // TODO: Weird promise magic
      setCheckedOutBranch(null);
      setCreateNew(false);
      refEditorElement.getModel().setText('');
    } catch (error) {
      refEditorElement.classList.add('is-focused');
      // TODO: Weird promise magic
      setCheckedOutBranch(null);
      if (!lib_gitPromptServer.GitError.is(error)) throw error;
    }
  };
  const cancelCreateNewBranch = () => {
    setCreateNew(false);
  };
  let refEditorElement;
  let branchNames = () => {
    let result = [];
    for (let name of props.branches.getNames()) {
      if (name) result.push(name);
    }
    let checkedOutBranchName = checkedOutBranch();
    if (checkedOutBranchName) {
      result.push(checkedOutBranchName);
    } else {
      let current = currentBranchName();
      if (current && !result.includes(current)) {
        result.push(current);
      }
    }
    return result;
  };
  const currentBranchName = () => {
    return props.currentBranch.isDetached() ? 'detached' : props.currentBranch.getName();
  };
  const disableControls = () => !!checkedOutBranch();
  let branchEditorClassNames = () => index.classnames('github-BranchMenuView-item', 'github-BranchMenuView-editor', {
    hidden: !createNew()
  });
  const branchSelectListClassNames = () => index.classnames('github-BranchMenuView-item', 'github-BranchMenuView-select', 'input-select', {
    hidden: !!createNew()
  });
  const iconClassNames = () => index.classnames('github-BranchMenuView-item', 'icon', {
    'icon-git-branch': !disableControls,
    'icon-sync': disableControls
  });
  const newBranchEditor = (() => {
    var _el$ = _tmpl$();
    web.insert(_el$, solid.createComponent(lib_gitPromptServer.AtomTextEditor, {
      ref(r$) {
        var _ref$ = refEditorElement;
        typeof _ref$ === "function" ? _ref$(r$) : refEditorElement = r$;
      },
      mini: true,
      get readOnly() {
        return disableControls() ? true : undefined;
      }
    }));
    solid.createRenderEffect(() => web.className(_el$, branchEditorClassNames()));
    return _el$;
  })();
  const selectBranchView = (() => {
    var _el$2 = _tmpl$3();
    _el$2.addEventListener("change", didSelectItem);
    web.insert(_el$2, solid.createComponent(solid.Show, {
      get when() {
        return props.currentBranch.isDetached;
      },
      get children() {
        var _el$3 = _tmpl$2();
        _el$3.disabled = true;
        web.insert(_el$3, () => props.currentBranch.getName());
        return _el$3;
      }
    }), null);
    web.insert(_el$2, solid.createComponent(solid.For, {
      get each() {
        return branchNames();
      },
      children: branchName => {
        return (() => {
          var _el$4 = _tmpl$4();
          _el$4.value = branchName;
          web.insert(_el$4, branchName);
          return _el$4;
        })();
      }
    }), null);
    solid.createRenderEffect(_p$ => {
      var _v$ = branchSelectListClassNames(),
        _v$2 = disableControls();
      _v$ !== _p$.e && web.className(_el$2, _p$.e = _v$);
      _v$2 !== _p$.t && (_el$2.disabled = _p$.t = _v$2);
      return _p$;
    }, {
      e: undefined,
      t: undefined
    });
    solid.createRenderEffect(() => _el$2.value = currentBranchName());
    return _el$2;
  })();
  return (() => {
    var _el$5 = _tmpl$5(),
      _el$6 = _el$5.firstChild,
      _el$7 = _el$6.firstChild,
      _el$8 = _el$7.nextSibling;
    web.insert(_el$5, solid.createComponent(lib_atom_commands.default, {
      get registry() {
        return props.commands;
      },
      target: ".github-BranchMenuView-editor atom-text-editor[mini]",
      get children() {
        return [solid.createComponent(lib_atom_commands.Command, {
          command: "tool-panel:unfocus",
          callback: cancelCreateNewBranch
        }), solid.createComponent(lib_atom_commands.Command, {
          command: "core:cancel",
          callback: cancelCreateNewBranch
        }), solid.createComponent(lib_atom_commands.Command, {
          command: "core:confirm",
          callback: createBranch
        })];
      }
    }), _el$6);
    web.insert(_el$6, newBranchEditor, _el$8);
    web.insert(_el$6, selectBranchView, _el$8);
    _el$8.$$click = createBranch;
    solid.createRenderEffect(_p$ => {
      var _v$3 = iconClassNames(),
        _v$4 = disableControls();
      _v$3 !== _p$.e && web.className(_el$7, _p$.e = _v$3);
      _v$4 !== _p$.t && (_el$8.disabled = _p$.t = _v$4);
      return _p$;
    }, {
      e: undefined,
      t: undefined
    });
    return _el$5;
  })();
}
web.delegateEvents(["click"]);

module.exports = BranchMenuView;
