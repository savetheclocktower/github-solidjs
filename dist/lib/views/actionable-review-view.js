'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var remote = require('@electron/remote');
var atom$1 = require('atom');
var index = require('../../index2.js');
var solid = require('../../solid.js');
var lib_atom_atomTextEditor = require('../atom/atom-text-editor.js');
var lib_atom_commands = require('../atom/commands.js');
var lib_atomEnvironment = require('../atom-environment.js');
var lib_packageConfig = require('../package-config.js');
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
/**
 * Where review views get their actions menus: Electron's, unless something
 * above provides another (specs do, to see and use the menu). A view's own
 * `createMenu`/`createMenuItem` props take precedence.
 */
const ActionsMenuContext = solid.createContext({
  createMenu: () => new Menu(),
  createMenuItem: options => new MenuItem(options)
});
function ActionableReviewView(rawProps) {
  const {
    commands,
    confirm,
    notifications
  } = lib_atomEnvironment.useAtom();
  const menuFactory = solid.useContext(ActionsMenuContext);
  const props = solid.mergeProps({
    createMenu: () => menuFactory.createMenu(),
    createMenuItem: options => menuFactory.createMenuItem(options)
  }, rawProps);
  let [editing, setEditing] = solid.createSignal(false);
  const onCancel = () => {
    if (buffer.getText() === props.originalContent.body) {
      setEditing(false);
    } else {
      let choice = confirm({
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
      // Ignore this. If it gets this far, it's been rethrown from something
      // that already generated an error notification, so there's nothing left
      // to do.
    }
  };
  const reportAbuse = async (commentUrl, author) => {
    const url = `https://github.com/contact/report-content?report=${encodeURIComponent(author)}&content_url=${encodeURIComponent(commentUrl)}`;
    await atom.openExternal(url);
  };
  const openOnGitHub = async url => {
    await atom.openExternal(url);
  };
  const showActionsMenu = (event, content, author) => {
    event.preventDefault();
    let menu = props.createMenu();
    if (content.viewerCanUpdate) {
      menu.append(props.createMenuItem({
        label: 'Edit',
        click: () => startEditing()
      }));
    }
    if (props.contentDeleter && 'viewerCanDelete' in content && content.viewerCanDelete) {
      menu.append(props.createMenuItem({
        label: 'Delete',
        click: () => props.contentDeleter(content.id)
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
  const buffer = new atom$1.TextBuffer();
  const startEditing = () => {
    buffer.setText(props.originalContent.body);
    setEditing(true);
  };
  // Focus the editor once it's on the page. `AtomTextEditor` attaches its
  // element in its own `onMount`, after this effect runs, so wait a frame.
  solid.createEffect(() => {
    let editor = editing() ? refEditor() : undefined;
    if (!editor) return;
    let frame = requestAnimationFrame(() => editor.getElement().focus());
    solid.onCleanup(() => cancelAnimationFrame(frame));
  });
  const editorClassNames = () => index.cx('github-Review-editable', {
    'github-Review-editable--disabled': props.isPosting
  });
  const [root, setRoot] = solid.createSignal();
  const editorContent = () => (() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild,
      _el$4 = _el$3.nextSibling;
    web.use(setRoot, _el$);
    web.insert(_el$, solid.createComponent(lib_atom_commands.default, {
      get target() {
        return root();
      },
      get children() {
        return [solid.createComponent(lib_atom_commands.Command, {
          get command() {
            return lib_packageConfig.commandName('submit-comment');
          },
          callback: onSubmitUpdate
        }), solid.createComponent(lib_atom_commands.Command, {
          command: "core:cancel",
          callback: onCancel
        })];
      }
    }), _el$2);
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
    _el$3.addEventListener("click", onCancel);
    _el$4.addEventListener("click", onSubmitUpdate);
    solid.createRenderEffect(_p$ => {
      var _v$ = editorClassNames(),
        _v$2 = props.isPosting,
        _v$3 = props.isPosting;
      _v$ !== _p$.e && web.className(_el$, _p$.e = _v$);
      _v$2 !== _p$.t && (_el$3.disabled = _p$.t = _v$2);
      _v$3 !== _p$.a && (_el$4.disabled = _p$.a = _v$3);
      return _p$;
    }, {
      e: undefined,
      t: undefined,
      a: undefined
    });
    return _el$;
  })();
  return solid.createComponent(solid.Show, {
    get when() {
      return editing();
    },
    get fallback() {
      return props.render(showActionsMenu);
    },
    get children() {
      return editorContent();
    }
  });
}

exports.ActionsMenuContext = ActionsMenuContext;
exports.default = ActionableReviewView;
