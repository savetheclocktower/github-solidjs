'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var atom = require('atom');
var eventKit = require('../../event-kit.js');
var index = require('../../index.js');
var path = require('path');
var solid = require('../../solid.js');
var lib_hooks_useIsActivePaneItem = require('../hooks/use-is-active-pane-item.js');
var lib_items_commitPreviewItem = require('../items/commit-preview-item.js');
var lib_utils_console = require('../utils/console.js');
var lib_views_commitView = require('../views/commit-view.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('../atom/uri-pattern.js');
require('url');
require('../atom/pane-item.js');
require('../../web.js');
require('../items/stub-item.js');
require('../containers/commit-preview-container.js');
require('../../index2.js');
require('../views/loading-view.js');
require('./commit-preview-controller.js');
require('../../worker-manager.js');
require('electron');
require('querystring');
require('os');
require('events');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-status');
require('../async-queue.js');
require('net');
require('../models/author.js');
require('../models/patch/file.js');
require('../models/branch.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/patch/patch-buffer.js');
require('../models/operation-states.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../views/git-timings-view.js');
require('../atom/octicon.js');
require('../../index4.js');
require('../atom/commands.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../models/model-observer.js');
require('../../tslib.es6.js');
require('../views/observe-model.js');

let DEBUG = true;
const CONSOLE = new lib_utils_console('[CommitController]', {
  enabled: DEBUG
});
const COMMIT_GRAMMAR_SCOPE = 'text.git-commit';
function chomp(line) {
  if (!line.endsWith('\n')) return line;
  return line.substring(0, line.length - 1);
}
function wrapCommitMessage(message) {
  // Hard wrap message (except for first line) at 72 characters.
  let results = [];
  let lines = message.split('\n');
  for (let [index, line] of lines.entries()) {
    if (line.length <= 72 || index === 0) {
      results.push(line);
    } else {
      let matches = line.match(/.{1,72}(\s|$)|\S+?(\s|$)/g);
      if (!matches) continue;
      for (let match of matches) {
        results.push(chomp(match));
      }
    }
  }
  return results.join('\n');
}
function CommitController(props) {
  let subs = new eventKit.eventKitExports.CompositeDisposable();
  const [key, setKey] = solid.createSignal(0);
  const forceUpdate = () => setKey(prev => prev + 1);
  const commitMessageBuffer = new atom.TextBuffer({
    text: props.repository.getCommitMessage()
  });
  const handleMessageChange = () => {
    if (!props.repository.isPresent()) return;
    setCommitMessage(commitMessageBuffer.getText(), {
      suppressUpdate: true
    });
  };
  const setGrammarOnEditor = (grammar, editor) => {
    let buffer = editor.getBuffer();
    // @ts-ignore Undocumented API
    buffer.setLanguageMode(
    // @ts-ignore Undocumented API
    props.grammars.languageModeForGrammarAndBuffer(grammar, editor));
  };
  // const previewWatcher = watchWorkspaceItem(
  //   props.workspace,
  //   CommitPreviewItem.buildURI(props.repository.getWorkingDirectoryPath()),
  //
  //   'commitPreviewActive'
  // );
  // subs.add(previewWatcher);
  subs.add(commitMessageBuffer.onDidChange(handleMessageChange));
  solid.onCleanup(() => subs.dispose());
  solid.onMount(() => {
    subs.add(props.workspace.onDidAddTextEditor(({
      textEditor
    }) => {
      CONSOLE.warn('Text editor added?', textEditor, textEditor?.getPath?.());
      if (props.repository.isPresent() && textEditor.getPath() === getCommitMessagePath()) {
        let grammar = props.grammars.grammarForScopeName(COMMIT_GRAMMAR_SCOPE);
        if (grammar) setGrammarOnEditor(grammar, textEditor);
      }
    }), props.workspace.onDidDestroyPaneItem(async ({
      item
    }) => {
      if (!itemHasPath(item)) return;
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
  const isActivePaneItem = lib_hooks_useIsActivePaneItem(props.workspace, lib_items_commitPreviewItem.buildURI(props.repository.getWorkingDirectoryPath()));
  solid.createEffect(prevRepository => {
    commitMessageBuffer.setTextViaDiff(getCommitMessage());
    if (prevRepository !== props.repository) ;
    return props.repository;
  }, props.repository);
  const repo = () => props.repository;
  const commit = (message, coAuthors = [], {
    amend = false
  } = {}) => {
    let msg, verbatim;
    if (isCommitMessageEditorExpanded()) {
      msg = getCommitMessageEditors()[0].getText();
      verbatim = false;
    } else {
      let wrapMessage = props.config.get('github.automaticCommitMessageWrapping');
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
  const getCommitMessage = () => {
    return repo().getCommitMessage();
  };
  const getCommitMessagePath = () => {
    let workdir = props.repository.getGitDirectoryPath();
    // if (!workdir) throw new Error('Workdir not known');
    return path.join(workdir ?? '', 'ATOM_COMMIT_EDITMSG');
  };
  const getCommitMessageEditors = () => {
    if (repo().isPresent()) return [];
    return props.workspace.getTextEditors().filter(editor => editor.getPath(), getCommitMessagePath());
  };
  const toggleExpandedCommitMessageEditor = async messageFromBox => {
    if (isCommitMessageEditorExpanded()) {
      if (commitMessageEditorIsInForeground()) {
        await closeAllOpenCommitMessageEditors();
        forceUpdate();
      } else {
        activateCommitMessageEditor();
      }
    } else {
      await openCommitMessageEditor(messageFromBox);
      forceUpdate();
    }
  };
  const isCommitMessageEditorExpanded = () => {
    return getCommitMessageEditors().length > 0;
  };
  const commitMessageEditorIsInForeground = () => {
    const commitMessageEditorsInForeground = props.workspace.getPanes().map(pane => pane.getActiveItem()).filter(item => itemHasPath(item) && item.getPath() === getCommitMessagePath());
    return commitMessageEditorsInForeground.length > 0;
  };
  const activateCommitMessageEditor = () => {
    let panes = props.workspace.getPanes();
    let editor = null;
    panes.find(pane => {
      editor = pane.getItems().find(item => itemHasPath(item) && item.getPath() === getCommitMessagePath()) ?? null;
    });
    return !!editor;
  };
  const closeAllOpenCommitMessageEditors = () => {
    return Promise.all(props.workspace.getPanes().map(pane => {
      return Promise.all(pane.getItems().map(async item => {
        if (itemHasPath(item) && item.getPath() === getCommitMessagePath()) {
          const destroyed = await pane.destroyItem(item);
          if (!destroyed) {
            pane.activateItem(item);
          }
        }
      }));
    }));
  };
  let grammarSubscription;
  const openCommitMessageEditor = async messageFromBox => {
    await index.fs.writeFile(getCommitMessagePath(), messageFromBox, 'utf8');
    const commitEditor = await props.workspace.open(getCommitMessagePath());
    const grammar = props.grammars.grammarForScopeName(COMMIT_GRAMMAR_SCOPE);
    if (grammar) {
      // @ts-ignore Bad API definition
      commitEditor.setGrammar(grammar);
    } else {
      grammarSubscription = props.grammars.onDidAddGrammar(grammarAdded);
      subs.add(grammarSubscription);
    }
  };
  const grammarAdded = grammar => {
    if (grammar.scopeName !== COMMIT_GRAMMAR_SCOPE) return;
    grammarSubscription?.dispose();
    for (let editor of getCommitMessageEditors()) {
      // @ts-ignore Bad API definition
      editor.setGrammar(grammar);
    }
  };
  const toggleCommitPreview = () => {
    const uri = lib_items_commitPreviewItem.buildURI(repo().getWorkingDirectoryPath());
    if (props.workspace.hide(uri)) {
      return Promise.resolve();
    } else {
      return props.workspace.open(uri, {
        searchAllPanes: true,
        pending: true
      });
    }
  };
  const activateCommitPreview = async () => {
    const uri = lib_items_commitPreviewItem.buildURI(repo().getWorkingDirectoryPath());
    // @ts-ignore Bad API definition
    return await props.workspace.open(uri, {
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
    get workspace() {
      return props.workspace;
    },
    get tooltips() {
      return props.tooltips;
    },
    get config() {
      return props.config;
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
    get commands() {
      return props.commands;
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
    get userStore() {
      return props.userStore;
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
function itemHasPath(item) {
  return item && 'getPath' in item && typeof item.getPath === 'function';
}

exports.COMMIT_GRAMMAR_SCOPE = COMMIT_GRAMMAR_SCOPE;
exports.default = CommitController;
