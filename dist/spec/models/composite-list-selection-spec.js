'use strict';

var lib_models_compositeListSelection = require('../../lib/models/composite-list-selection.js');
var spec_helpers = require('../helpers.js');
require('../../lib/models/list-selection.js');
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

describe('CompositeListSelection', () => {
  describe('selection', () => {
    it('allows specific items to be selected, but does not select across lists', () => {
      let selection = new lib_models_compositeListSelection({
        listsByKey: [['unstaged', ['a', 'b']], ['conflicts', ['c']], ['staged', ['d', 'e', 'f']]],
        idForItem: item => item
      });
      selection = selection.selectItem('e');
      expect(selection.getActiveListKey()).toBe('staged');
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['e']));
      selection = selection.selectItem('f', true);
      expect(selection.getActiveListKey()).toBe('staged');
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['e', 'f']));
      selection = selection.selectItem('d', true);
      expect(selection.getActiveListKey()).toBe('staged');
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['d', 'e']));
      selection = selection.selectItem('c', true);
      expect(selection.getActiveListKey()).toBe('staged');
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['d', 'e']));
    });
    it('allows the next and previous item to be selected', function () {
      let selection = new lib_models_compositeListSelection({
        listsByKey: [['unstaged', ['a', 'b']], ['conflicts', ['c']], ['staged', ['d', 'e']]],
        idForItem: item => item
      });
      expect(selection.getActiveListKey()).toBe('unstaged');
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['a']));
      selection = selection.selectNextItem();
      expect(selection.getActiveListKey()).toBe('unstaged');
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['b']));
      selection = selection.selectNextItem();
      expect(selection.getActiveListKey()).toBe('conflicts');
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['c']));
      selection = selection.selectNextItem();
      expect(selection.getActiveListKey()).toBe('staged');
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['d']));
      selection = selection.selectNextItem();
      expect(selection.getActiveListKey()).toBe('staged');
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['e']));
      selection = selection.selectNextItem();
      expect(selection.getActiveListKey()).toBe('staged');
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['e']));
      selection = selection.selectPreviousItem();
      expect(selection.getActiveListKey()).toBe('staged');
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['d']));
      selection = selection.selectPreviousItem();
      expect(selection.getActiveListKey()).toBe('conflicts');
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['c']));
      selection = selection.selectPreviousItem();
      expect(selection.getActiveListKey()).toBe('unstaged');
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['b']));
      selection = selection.selectPreviousItem();
      expect(selection.getActiveListKey()).toBe('unstaged');
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['a']));
      selection = selection.selectPreviousItem();
      expect(selection.getActiveListKey()).toBe('unstaged');
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['a']));
    });
    it('allows the selection to be expanded to the next or previous item', function () {
      let selection = new lib_models_compositeListSelection({
        listsByKey: [['unstaged', ['a', 'b']], ['conflicts', ['c']], ['staged', ['d', 'e']]],
        idForItem: item => item
      });
      expect(selection.getActiveListKey()).toBe('unstaged');
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['a']));
      selection = selection.selectNextItem(true);
      expect(selection.getActiveListKey()).toBe('unstaged');
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['a', 'b']));
      // Does not expand selections across lists
      selection = selection.selectNextItem(true);
      expect(selection.getActiveListKey()).toBe('unstaged');
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['a', 'b']));
      selection = selection.selectItem('e');
      selection = selection.selectPreviousItem(true);
      selection = selection.selectPreviousItem(true);
      expect(selection.getActiveListKey()).toBe('staged');
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['d', 'e']));
    });
    it('skips empty lists when selecting the next or previous item', () => {
      let selection = new lib_models_compositeListSelection({
        listsByKey: [['unstaged', ['a', 'b']], ['conflicts', []], ['staged', ['d', 'e']]],
        idForItem: item => item
      });
      selection = selection.selectNextItem();
      selection = selection.selectNextItem();
      expect(selection.getActiveListKey()).toBe('staged');
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['d']));
      selection = selection.selectPreviousItem();
      expect(selection.getActiveListKey()).toBe('unstaged');
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['b']));
    });
    it('collapses the selection when moving down with the next list empty or up with the previous list empty', () => {
      let selection = new lib_models_compositeListSelection({
        listsByKey: [['unstaged', ['a', 'b']], ['conflicts', []], ['staged', []]],
        idForItem: item => item
      });
      selection = selection.selectNextItem(true);
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['a', 'b']));
      selection = selection.selectNextItem();
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['b']));
      selection.updateLists([['unstaged', []], ['conflicts', []], ['staged', ['a', 'b']]]);
      selection = selection.selectNextItem();
      selection = selection.selectPreviousItem(true);
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['a', 'b']));
      selection = selection.selectPreviousItem();
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['a']));
    });
    it('allows selections to be added in the current active list, but updates the existing selection when activating a different list', () => {
      let selection = new lib_models_compositeListSelection({
        listsByKey: [['unstaged', ['a', 'b', 'c']], ['conflicts', []], ['staged', ['e', 'f', 'g']]],
        idForItem: item => item
      });
      selection = selection.addOrSubtractSelection('c');
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['a', 'c']));
      selection = selection.addOrSubtractSelection('g');
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['g']));
    });
    it('allows all items in the active list to be selected', () => {
      let selection = new lib_models_compositeListSelection({
        listsByKey: [['unstaged', ['a', 'b', 'c']], ['conflicts', []], ['staged', ['e', 'f', 'g']]],
        idForItem: item => item
      });
      selection = selection.selectAllItems();
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['a', 'b', 'c']));
      selection = selection.activateNextSelection();
      selection = selection.selectAllItems();
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['e', 'f', 'g']));
    });
    it('allows the first or last item in the active list to be selected', () => {
      let selection = new lib_models_compositeListSelection({
        listsByKey: [['unstaged', ['a', 'b', 'c']], ['conflicts', []], ['staged', ['e', 'f', 'g']]],
        idForItem: item => item
      });
      selection = selection.activateNextSelection();
      selection = selection.selectLastItem();
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['g']));
      selection = selection.selectFirstItem();
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['e']));
      selection = selection.selectLastItem(true);
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['e', 'f', 'g']));
      selection = selection.selectNextItem();
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['g']));
      selection = selection.selectFirstItem(true);
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['e', 'f', 'g']));
    });
    it('allows the last non-empty selection to be chosen', () => {
      let selection = new lib_models_compositeListSelection({
        listsByKey: [['unstaged', ['a', 'b', 'c']], ['conflicts', ['e', 'f']], ['staged', []]],
        idForItem: item => item
      });
      selection = selection.activateLastSelection();
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set(['e']));
    });
  });
  describe('updateLists(listsByKey)', () => {
    it('keeps the selection head of each list pointed to an item with the same id', () => {
      let listsByKey = [['unstaged', [{
        filePath: 'a'
      }, {
        filePath: 'b'
      }]], ['conflicts', [{
        filePath: 'c'
      }]], ['staged', [{
        filePath: 'd'
      }, {
        filePath: 'e'
      }, {
        filePath: 'f'
      }]]];
      let selection = new lib_models_compositeListSelection({
        listsByKey,
        idForItem: item => item.filePath
      });
      selection = selection.selectItem(listsByKey[0][1][1]);
      selection = selection.selectItem(listsByKey[2][1][1]);
      selection = selection.selectItem(listsByKey[2][1][2], true);
      listsByKey = [['unstaged', [{
        filePath: 'a'
      }, {
        filePath: 'q'
      }, {
        filePath: 'b'
      }, {
        filePath: 'r'
      }]], ['conflicts', [{
        filePath: 's'
      }, {
        filePath: 'c'
      }]], ['staged', [{
        filePath: 'd'
      }, {
        filePath: 't'
      }, {
        filePath: 'e'
      }, {
        filePath: 'f'
      }]]];
      selection = selection.updateLists(listsByKey);
      expect(selection.getActiveListKey()).toBe('staged');
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set([listsByKey[2][1][3]]));
      selection = selection.activatePreviousSelection();
      expect(selection.getActiveListKey()).toBe('conflicts');
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set([listsByKey[1][1][1]]));
      selection = selection.activatePreviousSelection();
      expect(selection.getActiveListKey()).toBe('unstaged');
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set([listsByKey[0][1][2]]));
    });
    it('collapses to the start of the previous selection if the old head item is removed', () => {
      let listsByKey = [['unstaged', [{
        filePath: 'a'
      }, {
        filePath: 'b'
      }, {
        filePath: 'c'
      }]], ['conflicts', []], ['staged', [{
        filePath: 'd'
      }, {
        filePath: 'e'
      }, {
        filePath: 'f'
      }]]];
      let selection = new lib_models_compositeListSelection({
        listsByKey,
        idForItem: item => item.filePath
      });
      selection = selection.selectItem(listsByKey[0][1][1]);
      selection = selection.selectItem(listsByKey[0][1][2], true);
      selection = selection.selectItem(listsByKey[2][1][1]);
      listsByKey = [['unstaged', [{
        filePath: 'a'
      }]], ['conflicts', []], ['staged', [{
        filePath: 'd'
      }, {
        filePath: 'f'
      }]]];
      selection = selection.updateLists(listsByKey);
      expect(selection.getActiveListKey()).toBe('staged');
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set([listsByKey[2][1][1]]));
      selection = selection.activatePreviousSelection();
      expect(selection.getActiveListKey()).toBe('unstaged');
      spec_helpers.assertEqualSets(selection.getSelectedItems(), new Set([listsByKey[0][1][0]]));
    });
    it('activates the first non-empty list following or preceding the current active list if one exists', () => {
      let selection = new lib_models_compositeListSelection({
        listsByKey: [['unstaged', ['a', 'b']], ['conflicts', []], ['staged', []]],
        idForItem: item => item
      });
      selection = selection.updateLists([['unstaged', []], ['conflicts', []], ['staged', ['a', 'b']]]);
      expect(selection.getActiveListKey()).toBe('staged');
      selection = selection.updateLists([['unstaged', ['a', 'b']], ['conflicts', []], ['staged', []]]);
      expect(selection.getActiveListKey()).toBe('unstaged');
    });
  });
});
