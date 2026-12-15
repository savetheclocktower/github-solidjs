'use strict';

var lib_models_listSelection = require('../../lib/models/list-selection.js');
var spec_helpers = require('../helpers.js');
require('../../helpers.js');
require('atom');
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
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../lib/models/author.js');
require('../../lib/solid-setup.js');
require('../../web.js');
require('../../solid.js');
require('@electron/remote');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/git-worker.js');
require('../../lib/models/command-config.js');
require('crypto');
require('../../lib/models/patch/file.js');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../console.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/models/event-logger.js');
require('../../lib/models/repository.js');
require('../../index4.js');
require('../../lib/models/repository-states/absent.js');
require('../../lib/models/repository-states/absent-guess.js');
require('../../lib/models/repository-states/loading.js');
require('../../lib/models/repository-states/loading-guess.js');
require('../../lib/models/repository-states/cloning.js');
require('../../lib/models/repository-states/destroyed.js');
require('../../lib/models/repository-states/empty.js');
require('../../lib/models/repository-states/initializing.js');
require('../../lib/models/repository-states/present.js');
require('../../discard-history.js');
require('../../lib/models/discard-history-stores.js');
require('../../lib/models/workspace-change-observer.js');
require('../../lib/models/repository-states/too-large.js');
require('../../lib/models/repository-states/untrusted-config.js');
require('../../lib/models/repository-states/untrusted.js');
require('../../lib/models/repository-states/untrusted-owner.js');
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
