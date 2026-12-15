'use strict';

var solid = require('../../solid.js');
var lib_containers_gitTabContainer = require('../containers/git-tab-container.js');
var lib_focusableGroup = require('../focusable-group.js');
var lib_items_gitTabItemContext = require('./git-tab-item-context.js');
require('atom');
require('../../index4.js');
require('../models/branch.js');
require('../models/commit.js');
require('../models/author.js');
require('../models/patch/builder.js');
require('../../console.js');
require('../models/patch/file.js');
require('../models/patch/file-patch.js');
require('../../helpers.js');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('./changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('./file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/patch/patch-buffer.js');
require('../controllers/git-tab-controller.js');
require('../atom-environment.js');
require('../../composite-git-strategy.js');
require('../async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('what-the-diff');
require('../git-prompt-server.js');
require('net');
require('../git-temp-dir.js');
require('../git-worker.js');
require('../models/command-config.js');
require('crypto');
require('../models/branch-set.js');
require('../models/operation-states.js');
require('../models/remote-set.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../views/git-timings-view.js');
require('../../web.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../hooks/use-mentionable-users.js');
require('../graphql/index.js');
require('../../graphql.web.js');
require('../hooks/use-config.js');
require('../hooks/use-model-value.js');
require('../../use-github-client.js');
require('../views/query-error-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('../views/offline-view.js');
require('../views/git-tab-view.js');
require('../controllers/commit-controller.js');
require('../hooks/use-is-active-pane-item.js');
require('./commit-preview-item.js');
require('../views/commit-view.js');
require('../atom/atom-text-editor.js');
require('../atom/commands.js');
require('../atom/tooltip.js');
require('../atom/ui/select.js');
require('../views/co-author-form.js');
require('../controllers/git-tab-header-controller.js');
require('../views/git-tab-header-view.js');
require('../controllers/recent-commits-controller.js');
require('./commit-detail-item.js');
require('../views/recent-commits-view.js');
require('../../moment.js');
require('../emoji.js');
require('../views/time-ago.js');
require('../views/git-identity-view.js');
require('../views/staging-view.js');
require('../models/composite-list-selection.js');
require('../models/list-selection.js');
require('../models/conflicts/resolution-progress.js');
require('../views/file-patch-list-item-view.js');
require('../views/merge-conflict-list-item-view.js');

/** The view for a {@link GitTabItem}. */
function GitTabItemView(props) {
  const [local, rest] = solid.splitProps(props, ['item']);
  // `item` won't change; the view gets replaced altogether rather than reused.
  //
  // NOTE: If this behavior changes, we need to adapt; check `PaneItemHost`
  // and its `<For>` loop.
  const item = solid.untrack(() => local.item);
  solid.createEffect(() => item.setWorkingDirectory(props.repository.getWorkingDirectoryPath()));
  return solid.createComponent(lib_items_gitTabItemContext.Provider, {
    value: item,
    get children() {
      return solid.createComponent(lib_focusableGroup.FocusableGroupContext.Provider, {
        get value() {
          return item.focusGroup;
        },
        get children() {
          return solid.createComponent(lib_containers_gitTabContainer, rest);
        }
      });
    }
  });
}

module.exports = GitTabItemView;
