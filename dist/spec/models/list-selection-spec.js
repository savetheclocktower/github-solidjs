'use strict';

var lib_models_listSelection = require('../../lib/models/list-selection.js');
var spec_helpers = require('../helpers.js');
require('../../helpers-DimZuspN.js');
require('atom');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('../../index-Bd1Ept0Z.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../../solid-z-Hc6QoT.js');
require('../../lib/atom/pane-item.js');
require('../../web-A_fTijwr.js');
require('../../event-kit-C8-2dERA.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/items/stub-item.js');
require('../../index-Cpnpdtc7.js');
require('../../lib/views/loading-view.js');
require('../../lib/models/author.js');
require('../../index-Br9Te2i6.js');
require('../../lib/atom/commands.js');
require('../../lib/atom/octicon.js');
require('../../lib/atom/button.js');
require('../../lib/views/file-patch-meta-view.js');
require('../../lib/atom/keystroke.js');
require('../../lib/items/commit-detail-item.js');
require('../../lib/containers/commit-detail-container.js');
require('../../lib/views/observe-model.js');
require('../../lib/models/model-observer.js');
require('../../lib/controllers/commit-detail-controller.js');
require('../../lib/views/commit-detail-view.js');
require('../../index-CtnYcQC_.js');
require('../../moment-CqgAsJ81.js');
require('../../lib/items/issueish-detail-item.js');
require('../../lib/models/patch/file.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../git-shell-out-strategy-Chrx3bGS.js');
require('../../index-CIp3_uWr.js');
require('electron');
require('child_process');
require('dugite');
require('what-the-status');
require('../../lib/async-queue.js');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/worker-manager.js');
require('querystring');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/models/event-logger.js');
require('../../lib/models/repository.js');
require('../../lib/models/repository-states/loading.js');
require('../../lib/models/repository-states/loading-guess.js');
require('../../lib/models/repository-states/absent.js');
require('../../lib/models/repository-states/absent-guess.js');
require('../../lib/models/repository-states/cloning.js');
require('../../lib/models/repository-states/destroyed.js');
require('../../lib/models/repository-states/empty.js');
require('../../lib/models/repository-states/initializing.js');
require('../../lib/models/repository-states/present.js');
require('../../lib/models/discard-history.js');
require('../../lib/models/discard-history-stores.js');
require('../../lib/models/workspace-change-observer.js');
require('../../lib/models/repository-states/too-large.js');
require('../utils.js');

// This class is mostly tested via CompositeListSelection and FilePatchSelection. This file contains unit tests that are
// more convenient to write directly against this class.
describe('ListSelection', () => {
  describe('coalesce', () => {
    it('correctly handles adding and subtracting a single item (regression)', () => {
      let selection = new lib_models_listSelection({
        items: ['a', 'b', 'c']
      });
      selection = selection.selectLastItem(true);
      selection = selection.coalesce();
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['a', 'b', 'c']));
      selection = selection.addOrSubtractSelection('b');
      selection = selection.coalesce();
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['a', 'c']));
      selection = selection.addOrSubtractSelection('b');
      selection = selection.coalesce();
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['a', 'b', 'c']));
    });
  });
  describe('selectItem', () => {
    // https://github.com/atom/github/issues/467
    it('selects an item when there are no selections', () => {
      let selection = new lib_models_listSelection({
        items: ['a', 'b', 'c']
      });
      selection = selection.addOrSubtractSelection('a');
      selection = selection.coalesce();
      spec_helpers.assert.strictEqual(selection.getSelectedItems().size, 0);
      selection = selection.selectItem('a', true);
      spec_helpers.assert.strictEqual(selection.getSelectedItems().size, 1);
    });
  });
});
