'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var atom = require('atom');
var solid = require('../../solid.js');
var lib_compositeGitStrategy = require('../../git-shell-out-strategy.js');
var lib_items_commitDetailItem = require('../items/commit-detail-item.js');
var tabGroup = require('../../tab-group.js');
var lib_views_dialogView = require('./dialog-view.js');
var lib_views_tabbable = require('./tabbable.js');
require('../package-config.js');
require('@electron/remote');
require('child_process');
require('dugite');
require('../../event-kit.js');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('what-the-diff');
require('what-the-status');
require('../async-queue.js');
require('../git-prompt-server.js');
require('net');
require('../../helpers.js');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../models/author.js');
require('../git-temp-dir.js');
require('../models/patch/file.js');
require('./git-timings-view.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../worker-manager.js');
require('electron');
require('querystring');
require('../models/branch-set.js');
require('../models/branch.js');
require('../models/commit.js');
require('../models/patch/builder.js');
require('../../console.js');
require('../models/patch/file-patch.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/patch/patch-buffer.js');
require('../models/operation-states.js');
require('../models/remote-set.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../atom/commands.js');
require('../atom/panel.js');
require('../../index6.js');
require('../atom/atom-text-editor.js');

var _tmpl$ = /*#__PURE__*/web.template(`<label class="github-DialogLabel github-CommitRef">Commit sha or ref:`);
async function openCommitDetailItem(ref, {
  workspace,
  repository
}) {
  try {
    await repository.getCommit(ref);
  } catch (error) {
    if (lib_compositeGitStrategy.GitError.is(error)) {
      error.userMessage = 'There is no commit associated with that reference.';
    }
    throw error;
  }
  const item = await workspace.open(lib_items_commitDetailItem.buildURI(repository.getWorkingDirectoryPath() ?? '', ref), {
    searchAllPanes: true
  });
  return item;
}
function OpenCommitDialog(rawProps) {
  const props = solid.mergeProps({
    inProgress: false
  }, rawProps);
  const [acceptEnabled, setAcceptEnabled] = solid.createSignal(false);
  const didChange = () => {
    let enabled = !buffer.isEmpty();
    if (acceptEnabled() !== enabled) {
      setAcceptEnabled(enabled);
    }
  };
  const accept = () => {
    let text = buffer.getText();
    if (text.length === 0) return Promise.resolve();
    return props.request.accept(text);
  };
  const buffer = new atom.TextBuffer();
  const sub = buffer.onDidChange(didChange);
  const tabGroup$1 = new tabGroup.TabGroup();
  solid.onMount(() => tabGroup$1.autofocus());
  solid.onCleanup(() => sub?.dispose());
  return solid.createComponent(lib_views_dialogView, {
    get acceptEnabled() {
      return acceptEnabled();
    },
    acceptClassName: "icon icon-commit",
    acceptText: "Open commit",
    accept: accept,
    get cancel() {
      return props.request.cancel;
    },
    tabGroup: tabGroup$1,
    get inProgress() {
      return props.inProgress;
    },
    get error() {
      return props.error;
    },
    get workspace() {
      return props.workspace;
    },
    get commands() {
      return props.commands;
    },
    get children() {
      var _el$ = _tmpl$();
        _el$.firstChild;
      web.insert(_el$, solid.createComponent(lib_views_tabbable.TabbableTextEditor, {
        tabGroup: tabGroup$1,
        get commands() {
          return props.commands;
        },
        autofocus: true,
        mini: true,
        buffer: buffer
      }), null);
      return _el$;
    }
  });
}

exports.default = OpenCommitDialog;
exports.openCommitDetailItem = openCommitDetailItem;
