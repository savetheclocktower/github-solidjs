'use strict';

var solid = require('../../solid.js');
var lib_containers_changedFileContainer = require('../containers/changed-file-container.js');
var lib_hooks_useWorkdirRepository = require('../hooks/use-workdir-repository.js');
require('../../event-kit.js');
require('../../index4.js');
require('../models/patch/patch-buffer.js');
require('atom');
require('util');
require('../controllers/changed-file-controller.js');
require('../controllers/multi-file-patch-controller.js');
require('path');
require('../atom-environment.js');
require('../../composite-git-strategy.js');
require('os');
require('../async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('assert');
require('what-the-diff');
require('../git-prompt-server.js');
require('net');
require('../../helpers.js');
require('events');
require('./changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('./file-patch-pane-item.js');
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
require('../models/operation-states.js');
require('../models/remote-set.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../views/git-timings-view.js');
require('../../web.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../views/multi-file-patch-view.js');
require('../atom/atom-text-editor.js');
require('../atom/commands.js');
require('../atom/decoration.js');
require('../../marker.js');
require('../atom/gutter.js');
require('../controllers/comment-gutter-decoration-controller.js');
require('./reviews-item.js');
require('../hooks/use-config.js');
require('../hooks/use-model-value.js');
require('../views/file-patch-header-view.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../views/hunk-header-view.js');
require('../../keystroke.js');
require('../atom/tooltip.js');
require('../hooks/use-auto-close-when-empty.js');
require('../views/loading-view.js');

/** The view for a {@link ChangedFileItem}. */
function ChangedFileItemView(props) {
  const [local, rest] = solid.splitProps(props, ['item']);
  const repository = lib_hooks_useWorkdirRepository.useWorkdirRepository(() => props.workdirContextPool, () => local.item.workingDirectory);
  return solid.createComponent(lib_containers_changedFileContainer, solid.mergeProps(rest, {
    itemType: "ChangedFileItem",
    get repository() {
      return repository();
    },
    get relPath() {
      return local.item.relPath;
    },
    get workingDirectory() {
      return local.item.workingDirectory;
    },
    get stagingStatus() {
      return local.item.stagingStatus;
    },
    destroy: () => local.item.destroy(),
    autoClose: () => local.item.autoClose(),
    get wasRestored() {
      return local.item.wasRestored;
    },
    refEditor: editor => local.item.didEmbedTextEditor(editor),
    onDidLoadPatch: patch => local.item.didLoadPatch(patch)
  }));
}

module.exports = ChangedFileItemView;
