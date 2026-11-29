'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var atom = require('atom');
var index = require('../../index.js');
var path = require('path');
var solid = require('../../solid.js');
var lib_atomEnvironment = require('../atom-environment.js');
var lib_hooks_useIsActivePaneItem = require('../hooks/use-is-active-pane-item.js');
var lib_items_commitPreviewItem = require('../items/commit-preview-item.js');
var lib_packageConfig = require('../package-config.js');
var lib_utils_console = require('../../console.js');
var lib_views_commitView = require('../views/commit-view.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('../atom/uri-pattern.js');
require('url');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../../package-json.js');
require('../../web.js');
require('../../index2.js');
require('../atom/atom-text-editor.js');
require('../../helpers.js');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../models/author.js');
require('../atom/commands.js');
require('../atom/ui/select.js');
require('../atom/tooltip.js');
require('../focusable-group.js');
require('../hooks/use-config.js');
require('../hooks/use-model-value.js');
require('../views/co-author-form.js');

const DEBUG = false;
new lib_utils_console.Console('[CommitController]', {
  enabled: DEBUG
});
const COMMIT_GRAMMAR_SCOPE = 'text.git-commit';
function chomp(line) {
  if (!line.endsWith('\n')) return line;
  return line.substring(0, line.length - 1);
}
function wrapCommitMessage(message) {
  // Hard wrap message (except for first line) at 72 characters.
  const results = [];
  const lines = message.split('\n');
  for (const [index, line] of lines.entries()) {
    if (line.length <= 72 || index === 0) {
      results.push(line);
    } else {
      const matches = line.match(/.{1,72}(\s|$)|\S+?(\s|$)/g);
      if (!matches) continue;
      for (const match of matches) {
        results.push(chomp(match));
      }
    }
  }
  return results.join('\n');
}
function CommitController(props) {
  const subs = new atom.CompositeDisposable();
  const {
    commands,
    config,
    grammars,
    tooltips,
    workspace
  } = lib_atomEnvironment.useAtom();
  // Pulsar doesn't tell us reactively which editors are open, so note when
  // that might have changed. (Read by `isCommitMessageEditorExpanded`.)
  const [editorsChanged, noteEditorsChanged] = solid.createSignal(undefined, {
    equals: false
  });
  // Initial buffer value will be seeded by the effect just below.
  const commitMessageBuffer = new atom.TextBuffer({
    text: ''
  });
  solid.createEffect(solid.on(() => props.repository, repo => {
    const sync = () => commitMessageBuffer.setTextViaDiff(repo.getCommitMessage());
    sync();
    const sub = repo.onDidUpdate(sync);
    solid.onCleanup(() => sub.dispose());
    // previewWatcher.setPattern(CommitPreviewItem.buildURI(repo.getWorkingDirectoryPath()));
  }));
  const handleMessageChange = () => {
    if (!props.repository.isPresent()) return;
    setCommitMessage(commitMessageBuffer.getText(), {
      suppressUpdate: true
    });
  };
  // const previewWatcher = watchWorkspaceItem(
  //   workspace,
  //   CommitPreviewItem.buildURI(props.repository.getWorkingDirectoryPath()),
  //
  //   'commitPreviewActive'
  // );
  // subs.add(previewWatcher);
  // eslint-disable-next-line solid/reactivity -- runs at event time
  subs.add(commitMessageBuffer.onDidChange(handleMessageChange));
  solid.onCleanup(() => subs.dispose());
  solid.onMount(() => {
    subs.add(
    // eslint-disable-next-line solid/reactivity -- runs at event time
    workspace.onDidAddTextEditor(({
      textEditor
    }) => {
      noteEditorsChanged();
      if (props.repository.isPresent() && textEditor.getPath() === getCommitMessagePath()) {
        const grammar = grammars.grammarForScopeName(COMMIT_GRAMMAR_SCOPE);
        if (grammar) textEditor.setGrammar(grammar);
      }
    }),
    // eslint-disable-next-line solid/reactivity -- runs at event time
    workspace.onDidDestroyPaneItem(async ({
      item
    }) => {
      if (!itemHasPath(item)) return;
      noteEditorsChanged();
      if (props.repository.isPresent() && item.getPath?.() === getCommitMessagePath() && getCommitMessageEditors().length === 0) {
        // We closed the last editor pointing to the commit message file.
        try {
          commitMessageBuffer.setText(await index.fs.readFile(getCommitMessagePath(), {
            encoding: 'utf8'
          }));
        } catch (error) {
          if (error.code !== 'ENOENT') throw error;
        }
      }
    }));
  });
  const operationStates = () => props.repository.getOperationStates();
  let refCommitView;
  // Whether this repository's commit preview is showing.
  const isActivePaneItem = lib_hooks_useIsActivePaneItem(item => item instanceof lib_items_commitPreviewItem && item.getWorkingDirectory() === (props.repository.getWorkingDirectoryPath() ?? ''));
  const repo = () => props.repository;
  const commit = (message, coAuthors = [], {
    amend = false
  } = {}) => {
    let msg, verbatim;
    if (isCommitMessageEditorExpanded()) {
      msg = getCommitMessageEditors()[0].getText();
      verbatim = false;
    } else {
      const wrapMessage = config.get(lib_packageConfig.configKey('automaticCommitMessageWrapping'));
      msg = wrapMessage ? wrapCommitMessage(message) : message;
      verbatim = true;
    }
    return props.commit(msg.trim(), {
      amend,
      coAuthors,
      verbatim
    });
  };
  const setCommitMessage = (message, options = {}) => {
    if (!repo().isPresent()) return;
    repo().setCommitMessage(message, options);
  };
  const getCommitMessagePath = () => {
    const workdir = props.repository.getGitDirectoryPath();
    // if (!workdir) throw new Error('Workdir not known');
    return path.join(workdir ?? '', 'ATOM_COMMIT_EDITMSG');
  };
  const getCommitMessageEditors = () => {
    if (!repo().isPresent()) return [];
    return workspace.getTextEditors().filter(editor => editor.getPath() === getCommitMessagePath());
  };
  const toggleExpandedCommitMessageEditor = async messageFromBox => {
    if (isCommitMessageEditorExpanded()) {
      if (commitMessageEditorIsInForeground()) {
        await closeAllOpenCommitMessageEditors();
        noteEditorsChanged();
      } else {
        activateCommitMessageEditor();
      }
    } else {
      await openCommitMessageEditor(messageFromBox);
      noteEditorsChanged();
    }
  };
  const isCommitMessageEditorExpanded = () => {
    editorsChanged();
    return getCommitMessageEditors().length > 0;
  };
  const commitMessageEditorIsInForeground = () => {
    const commitMessageEditorsInForeground = workspace.getPanes().map(pane => pane.getActiveItem()).filter(item => itemHasPath(item) && item.getPath() === getCommitMessagePath());
    return commitMessageEditorsInForeground.length > 0;
  };
  const activateCommitMessageEditor = () => {
    for (let pane of workspace.getPanes()) {
      let editor = pane.getItems().find(item => itemHasPath(item) && item.getPath() === getCommitMessagePath());
      if (editor) {
        pane.activate();
        pane.activateItem(editor);
        return;
      }
    }
  };
  // Pulsar prompts to save only when closing the last editor for a buffer,
  // and a closed editor lets go of its buffer a moment after it's destroyed.
  // So close all but one, wait for the buffer to notice, then close the last
  // so that Pulsar can prompt for any unsaved changes.
  const closeAllOpenCommitMessageEditors = async () => {
    let editors = getCommitMessageEditors();
    let last = editors.pop();
    if (!last) return;
    for (let editor of editors) {
      let pane = workspace.paneForItem(editor);
      if (pane && !(await pane.destroyItem(editor))) pane.activateItem(editor);
    }
    await untilSoleEditor(last.getBuffer());
    let pane = workspace.paneForItem(last);
    if (pane && !(await pane.destroyItem(last))) pane.activateItem(last);
  };
  let grammarSubscription;
  const openCommitMessageEditor = async messageFromBox => {
    await index.fs.writeFile(getCommitMessagePath(), messageFromBox, 'utf8');
    const commitEditor = await workspace.open(getCommitMessagePath());
    const grammar = grammars.grammarForScopeName(COMMIT_GRAMMAR_SCOPE);
    if (grammar && commitEditor instanceof atom.TextEditor) {
      commitEditor.setGrammar(grammar);
    } else {
      grammarSubscription = grammars.onDidAddGrammar(grammarAdded);
      subs.add(grammarSubscription);
    }
  };
  const grammarAdded = grammar => {
    if (grammar.scopeName !== COMMIT_GRAMMAR_SCOPE) return;
    grammarSubscription?.dispose();
    for (const editor of getCommitMessageEditors()) {
      editor.setGrammar(grammar);
    }
  };
  const toggleCommitPreview = () => {
    const uri = lib_items_commitPreviewItem.buildURI(repo().getWorkingDirectoryPath());
    if (workspace.hide(uri)) {
      return Promise.resolve();
    } else {
      return workspace.open(uri, {
        searchAllPanes: true,
        pending: true
      });
    }
  };
  const activateCommitPreview = async () => {
    const uri = lib_items_commitPreviewItem.buildURI(repo().getWorkingDirectoryPath());
    // @ts-ignore Bad API definition
    return await workspace.open(uri, {
      searchAllPanes: true,
      pending: true,
      activate: true
    });
  };
  return solid.createComponent(lib_views_commitView.default, {
    ref(r$) {
      var _ref$ = refCommitView;
      typeof _ref$ === "function" ? _ref$(r$) : refCommitView = r$;
    },
    get stagedChangesExist() {
      return props.stagedChangesExist;
    },
    get mergeConflictsExist() {
      return props.mergeConflictsExist;
    },
    get prepareToCommit() {
      return props.prepareToCommit;
    },
    commit: commit,
    get abortMerge() {
      return props.abortMerge;
    },
    maximumCharacterLimit: 72,
    messageBuffer: commitMessageBuffer,
    get isMerging() {
      return props.isMerging;
    },
    get isCommitting() {
      return operationStates().isCommitInProgress();
    },
    get lastCommit() {
      return props.lastCommit;
    },
    get currentBranch() {
      return props.currentBranch;
    },
    toggleExpandedCommitMessageEditor: toggleExpandedCommitMessageEditor,
    get deactivateCommitBox() {
      return isCommitMessageEditorExpanded();
    },
    get mentionableUsers() {
      return props.mentionableUsers;
    },
    get selectedCoAuthors() {
      return props.selectedCoAuthors;
    },
    get updateSelectedCoAuthors() {
      return props.updateSelectedCoAuthors;
    },
    toggleCommitPreview: toggleCommitPreview,
    activateCommitPreview: activateCommitPreview,
    get commitPreviewActive() {
      return isActivePaneItem();
    }
  });
}
// CommitController.focus = { ...CommitView.focus };
/**
 * Resolves once `buffer` has at most one editor, or after about a second.
 * (`hasMultipleEditors` is undocumented; it compares the buffer's refcount.)
 */
async function untilSoleEditor(buffer) {
  // @ts-ignore Undocumented API
  let shared = () => buffer.hasMultipleEditors();
  for (let i = 0; i < 100 && shared(); i++) {
    await new Promise(resolve => setTimeout(resolve, 10));
  }
}
function itemHasPath(item) {
  return item && 'getPath' in item && typeof item.getPath === 'function';
}

exports.COMMIT_GRAMMAR_SCOPE = COMMIT_GRAMMAR_SCOPE;
exports.default = CommitController;
