'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var atom = require('atom');
var solid = require('../../solid.js');
var lib_models_repositoryStates_state = require('../../composite-git-strategy.js');
var lib_hooks_useModelValue = require('../hooks/use-model-value.js');
var lib_items_commitDetailItem = require('../items/commit-detail-item.js');
var lib_tabGroup = require('../tab-group.js');
var lib_views_dialogView = require('./dialog-view.js');
var lib_views_tabbable = require('./tabbable.js');
require('os');
require('../async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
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
require('what-the-diff');
require('../git-prompt-server.js');
require('net');
require('../../helpers.js');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../models/author.js');
require('../git-temp-dir.js');
require('../git-worker.js');
require('../models/command-config.js');
require('crypto');
require('../models/patch/file.js');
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
require('./git-timings-view.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../atom/commands.js');
require('../atom-environment.js');
require('../atom/panel.js');
require('../atom/atom-text-editor.js');
require('../atom/ui/select.js');

var _tmpl$ = /*#__PURE__*/web.template(`<label class="github-DialogLabel github-CommitRef">Commit sha or ref:`);
/** Opens the commit `ref` names in a detail item, if there is one. */
async function openCommitDetailItem(ref, repository, workspace) {
  try {
    await repository.getCommit(ref);
  } catch (error) {
    if (lib_models_repositoryStates_state.GitError.is(error)) {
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
  const accept = () => {
    if (!acceptEnabled()) return;
    let text = buffer.getText();
    if (text.length === 0) return Promise.resolve();
    return props.request.accept(text);
  };
  const buffer = new atom.TextBuffer();
  const acceptEnabled = lib_hooks_useModelValue.useModelValue(() => buffer, buffer => !buffer.isEmpty(), (buffer, cb) => buffer.onDidChange(cb));
  const tabGroup = new lib_tabGroup();
  solid.onMount(() => tabGroup.autofocus());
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
    tabGroup: tabGroup,
    get inProgress() {
      return props.inProgress;
    },
    get error() {
      return props.error;
    },
    get children() {
      var _el$ = _tmpl$();
        _el$.firstChild;
      web.insert(_el$, solid.createComponent(lib_views_tabbable.TabbableTextEditor, {
        tabGroup: tabGroup,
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
