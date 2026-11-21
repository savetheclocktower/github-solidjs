'use strict';

var web = require('../../web.js');
var remote = require('@electron/remote');
var atom = require('atom');
var index = require('../../index2.js');
var solid = require('../../solid.js');
var lib_atom_atomTextEditor = require('../atom/atom-text-editor.js');
var lib_atom_commands = require('../atom/commands.js');
require('../../_commonjsHelpers.js');
require('../../helpers.js');
require('../../index.js');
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

var _tmpl$ = /*#__PURE__*/web.template(`<div><footer class=github-Review-editable-footer><button class="github-Review-editableCancelButton btn btn-sm"title="Cancel editing comment">Cancel</button><button class="github-Review-updateCommentButton btn btn-sm btn-primary"title="Update comment">Update comment`);
const {
  Menu,
  MenuItem,
  getCurrentWindow
} = remote;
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
    await remote.shell.openExternal(url);
  };
  const openOnGitHub = async url => {
    await remote.shell.openExternal(url);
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
  const editorClassName = index.classnames('github-Review-editable', {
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
    web.insert(_el$, solid.createComponent(lib_atom_atomTextEditor.default, {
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
