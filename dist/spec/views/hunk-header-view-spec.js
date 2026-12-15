'use strict';

var index = require('../../index5.js');
var index$1 = require('../../index3.js');
var lib_atom_keystroke = require('../../keystroke.js');
var lib_models_patch_hunk = require('../../lib/models/patch/hunk.js');
var lib_views_hunkHeaderView = require('../../lib/views/hunk-header-view.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../lib/atom-environment.js');
require('../../index2.js');
require('../../lib/atom/tooltip.js');
require('../../helpers.js');
require('atom');
require('../../index.js');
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

// Port changes: `itemType` is a name rather than the item class, and the
// keystroke and tooltip are read from the DOM and the tooltip manager rather
// than from child component props.
describe('HunkHeaderView', () => {
  let hunk;
  beforeEach(() => {
    hunk = new lib_models_patch_hunk({
      oldStartRow: 0,
      oldRowCount: 10,
      newStartRow: 1,
      newRowCount: 11,
      sectionHeading: 'section heading',
      marker: null,
      regions: []
    });
  });
  function build(overrides = {}) {
    let [props, setProps] = index$1.createStore({
      refTarget: undefined,
      hunk,
      isSelected: false,
      selectionMode: 'hunk',
      stagingStatus: 'unstaged',
      toggleSelectionLabel: 'default',
      discardSelectionLabel: 'default',
      toggleSelection: () => {},
      discardSelection: () => {},
      mouseDown: () => {},
      itemType: 'ChangedFileItem',
      ...overrides
    });
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_hunkHeaderView, props));
    let find = selector => result.container.querySelector(selector);
    return {
      ...result,
      setProps,
      find,
      root: () => find('.github-HunkHeaderView')
    };
  }
  it('applies a CSS class when selected', () => {
    let {
      root,
      setProps
    } = build({
      isSelected: true
    });
    spec_helpers.assert.isTrue(root().classList.contains('github-HunkHeaderView--isSelected'));
    setProps({
      isSelected: false
    });
    spec_helpers.assert.isFalse(root().classList.contains('github-HunkHeaderView--isSelected'));
  });
  it('applies a CSS class in hunk selection mode', () => {
    let {
      root,
      setProps
    } = build({
      selectionMode: 'hunk'
    });
    spec_helpers.assert.isTrue(root().classList.contains('github-HunkHeaderView--isHunkMode'));
    setProps({
      selectionMode: 'line'
    });
    spec_helpers.assert.isFalse(root().classList.contains('github-HunkHeaderView--isHunkMode'));
  });
  it('renders the hunk header title', () => {
    let {
      find
    } = build();
    spec_helpers.assert.strictEqual(find('.github-HunkHeaderView-title').textContent, '@@ -0,10 +1,11 @@ section heading');
  });
  it('renders a button to toggle the selection', () => {
    let toggleSelection = jasmine.createSpy('toggleSelection');
    let {
      find
    } = build({
      toggleSelectionLabel: 'Do the thing',
      toggleSelection
    });
    let button = find('button.github-HunkHeaderView-stageButton');
    // (The button also shows the toggle's keystroke; see below.)
    let keystroke = button.querySelector('.keystroke')?.textContent ?? '';
    spec_helpers.assert.strictEqual(button.textContent.replace(keystroke, ''), 'Do the thing');
    index.fireEvent.click(button);
    spec_helpers.assert.isTrue(toggleSelection.wasCalled);
  });
  it('includes the keystroke for the toggle action', () => {
    let element = document.createElement('div');
    element.className = 'github-HunkHeaderViewTest';
    let sub = atom.keymaps.add(__filename, {
      '.github-HunkHeaderViewTest': {
        'ctrl-enter': 'core:confirm'
      }
    });
    let {
      find
    } = build({
      toggleSelectionLabel: 'text',
      refTarget: element
    });
    // The binding for the target wins over the general `core:confirm` ones.
    spec_helpers.assert.strictEqual(find('.github-HunkHeaderView-stageButton .keystroke').textContent, lib_atom_keystroke.underscorePlusExports.humanizeKeystroke('ctrl-enter'));
    sub.dispose();
  });
  it('renders a button to discard an unstaged selection', () => {
    let discardSelection = jasmine.createSpy('discardSelection');
    let {
      find
    } = build({
      stagingStatus: 'unstaged',
      discardSelectionLabel: 'Nope',
      discardSelection
    });
    let button = find('button.github-HunkHeaderView-discardButton');
    spec_helpers.assert.isNotNull(button);
    let tooltips = atom.tooltips.findTooltips(button);
    spec_helpers.assert.lengthOf(tooltips, 1);
    spec_helpers.assert.strictEqual(tooltips[0].getTitle(), 'Nope');
    index.fireEvent.click(button);
    spec_helpers.assert.isTrue(discardSelection.wasCalled);
  });
  it('triggers the mousedown handler', () => {
    let mouseDown = jasmine.createSpy('mouseDown');
    let {
      root
    } = build({
      mouseDown
    });
    index.fireEvent.mouseDown(root());
    spec_helpers.assert.isTrue(mouseDown.wasCalled);
    spec_helpers.assert.strictEqual(mouseDown.mostRecentCall.args[1], hunk);
  });
  it('stops mousedown events on the toggle button from propagating', () => {
    let mouseDown = jasmine.createSpy('mouseDown');
    let {
      find
    } = build({
      mouseDown
    });
    let event = new MouseEvent('mousedown', {
      bubbles: true
    });
    let stopPropagation = spyOn(event, 'stopPropagation').andCallThrough();
    find('.github-HunkHeaderView-stageButton').dispatchEvent(event);
    spec_helpers.assert.isFalse(mouseDown.wasCalled);
    spec_helpers.assert.isTrue(stopPropagation.wasCalled);
  });
  it('does not render extra buttons when in a CommitDetailItem', () => {
    let {
      find
    } = build({
      itemType: 'CommitDetailItem'
    });
    spec_helpers.assert.isNull(find('.github-HunkHeaderView-stageButton'));
    spec_helpers.assert.isNull(find('.github-HunkHeaderView-discardButton'));
  });
});
