'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web-A_fTijwr.js');
var solid = require('../../solid-z-Hc6QoT.js');
var atom = require('atom');
var lib_items_commitDetailItem = require('../items/commit-detail-item.js');
var lib_views_dialogView = require('./dialog-view.js');
var tabGroup = require('../../tab-group-CL6j4xG9.js');
var lib_views_tabbable = require('./tabbable.js');
var lib_compositeGitStrategy = require('../../git-shell-out-strategy-Chrx3bGS.js');
require('../atom/pane-item.js');
require('../../event-kit-C8-2dERA.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/stub-item.js');
require('../containers/commit-detail-container.js');
require('../../index-Cpnpdtc7.js');
require('./observe-model.js');
require('../models/model-observer.js');
require('./loading-view.js');
require('../controllers/commit-detail-controller.js');
require('./commit-detail-view.js');
require('../../index-CtnYcQC_.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('../../moment-CqgAsJ81.js');
require('../atom/commands.js');
require('../atom/panel.js');
require('../../helpers-DimZuspN.js');
require('../../index-Bd1Ept0Z.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../models/author.js');
require('../../index-Br9Te2i6.js');
require('../atom/octicon.js');
require('../atom/button.js');
require('./file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../items/issueish-detail-item.js');
require('../models/patch/file.js');
require('../models/patch/patch-buffer.js');
require('../../index-CIp3_uWr.js');
require('electron');
require('child_process');
require('dugite');
require('what-the-status');
require('../async-queue.js');
require('../git-prompt-server.js');
require('net');
require('../git-temp-dir.js');
require('./git-timings-view.js');
require('../worker-manager.js');
require('querystring');
require('../models/branch-set.js');
require('../models/branch.js');
require('../models/commit.js');
require('../models/patch/builder.js');
require('../models/patch/file-patch.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/operation-states.js');
require('../models/remote-set.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');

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
  const item = await workspace.open(lib_items_commitDetailItem.buildURI(repository.getWorkingDirectoryPath(), ref), {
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
