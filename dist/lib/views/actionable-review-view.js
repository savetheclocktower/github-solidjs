'use strict';

var web = require('../../web.js');
var index = require('../../index3.js');
var atom = require('atom');
var index$1 = require('../../index4.js');
var solid = require('../../solid.js');
var lib_gitPromptServer = require('../../worker-manager.js');
var lib_atom_commands = require('../atom/commands.js');
require('../../_commonjsHelpers.js');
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

var _tmpl$ = /*#__PURE__*/web.template(`<div><footer class=github-Review-editable-footer><button class="github-Review-editableCancelButton btn btn-sm"title="Cancel editing comment">Cancel</button><button class="github-Review-updateCommentButton btn btn-sm btn-primary"title="Update comment">Update comment`);
const {
  Menu,
  MenuItem,
  getCurrentWindow
} = index.remote;
const FUNC_EMPTY = () => {};
function ActionableReviewView(rawProps) {
  const props = solid.mergeProps({
    confirm: FUNC_EMPTY,
    createMenu: () => new Menu(),
    createMenuItem: options => new MenuItem(options)
  }, rawProps);
  let [editing, setEditing] = solid.createSignal(false);
  const onCancel = () => {
    if (buffer.getText() === props.originalContent.body) {
      setEditing(false);
    } else {
      let choice = props.confirm({
        message: 'Are you sure you want to discard your unsaved changes?',
        buttons: ['OK', 'Cancel']
      });
      if (choice === 0) {
        setEditing(false);
      }
    }
  };
  const onSubmitUpdate = async () => {
    let text = buffer.getText();
    if (text === props.originalContent.body || text === '') {
      setEditing(false);
      return;
    }
    try {
      await props.contentUpdater(props.originalContent.id, text);
      setEditing(false);
    } catch (e) {
      buffer.setText(text);
    }
  };
  const reportAbuse = async (commentUrl, author) => {
    const url = `https://github.com/contact/report-content?report=${encodeURIComponent(author)}&content_url=${encodeURIComponent(commentUrl)}`;
    await index.rendererExports.shell.openExternal(url);
  };
  const openOnGitHub = async url => {
    await index.rendererExports.shell.openExternal(url);
  };
  const showActionsMenu = (event, content, author) => {
    event.preventDefault();
    let menu = props.createMenu();
    if (content.viewerCanUpdate) {
      menu.append(props.createMenuItem({
        label: 'Edit',
        click: () => setEditing(true)
      }));
    }
    menu.append(props.createMenuItem({
      label: 'Open on GitHub',
      click: () => openOnGitHub(content.url)
    }));
    let login = author?.login;
    if (login) {
      menu.append(props.createMenuItem({
        label: 'Report abuse',
        click: () => reportAbuse(content.url, login)
      }));
    }
    menu.popup({
      window: getCurrentWindow()
    });
  };
  const [refEditor, setRefEditor] = solid.createSignal();
  let refRoot;
  const buffer = new atom.TextBuffer();
  solid.createEffect(wasEditing => {
    let isEditing = editing();
    if (isEditing && !wasEditing) {
      buffer.setText(props.originalContent.body);
      // TODO: Ref editor?
    }
  }, editing());
  const editorClassName = index$1.classnames('github-Review-editable', {
    'github-Review-editable--disabled': props.isPosting
  });
  const commandsContent = solid.createComponent(lib_atom_commands.default, {
    get registry() {
      return props.commands;
    },
    target: refRoot,
    get children() {
      return [solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:submit-comment",
        callback: onSubmitUpdate
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "core:cancel",
        callback: onCancel
      })];
    }
  });
  const editorContent = (() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild,
      _el$4 = _el$3.nextSibling;
    var _ref$ = refRoot;
    typeof _ref$ === "function" ? web.use(_ref$, _el$) : refRoot = _el$;
    web.className(_el$, editorClassName);
    web.insert(_el$, commandsContent, _el$2);
    web.insert(_el$, solid.createComponent(lib_gitPromptServer.AtomTextEditor, {
      buffer: buffer,
      lineNumberGutterVisible: false,
      softWrapped: true,
      autoHeight: true,
      get readOnly() {
        return props.isPosting;
      },
      refModel: setRefEditor
    }), _el$2);
    _el$3.$$click = onCancel;
    _el$4.$$click = onSubmitUpdate;
    solid.createRenderEffect(_p$ => {
      var _v$ = props.isPosting,
        _v$2 = props.isPosting;
      _v$ !== _p$.e && (_el$3.disabled = _p$.e = _v$);
      _v$2 !== _p$.t && (_el$4.disabled = _p$.t = _v$2);
      return _p$;
    }, {
      e: undefined,
      t: undefined
    });
    return _el$;
  })();
  if (editing()) {
    return editorContent;
  } else {
    return props.render(showActionsMenu);
  }
}
web.delegateEvents(["click"]);

module.exports = ActionableReviewView;
