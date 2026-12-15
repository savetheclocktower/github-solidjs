'use strict';

var index = require('../../index5.js');
var lib_controllers_reactionPickerController = require('../../lib/controllers/reaction-picker-controller.js');
var lib_helpers = require('../../helpers.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../lib/views/reaction-picker-view.js');
require('../../index2.js');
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
require('../../index3.js');
require('../../lib/atom-environment.js');

// Port changes: these click the rendered picker's buttons instead of calling
// the view's props, and `tooltipHolder` is an accessor instead of a
// `RefHolder`. Dropped: "passes props" (the props are typed now).
describe('ReactionPickerController', () => {
  function build(viewerReacted = [], tooltip = {
    dispose: jasmine.createSpy('dispose')
  }) {
    let addReaction = jasmine.createSpy('addReaction').andReturn(Promise.resolve());
    let removeReaction = jasmine.createSpy('removeReaction').andReturn(Promise.resolve());
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_controllers_reactionPickerController, {
      addReaction: addReaction,
      removeReaction: removeReaction,
      viewerReacted: viewerReacted,
      tooltipHolder: () => tooltip ?? undefined
    }));
    let button = content => Array.from(result.container.querySelectorAll('.github-ReactionPicker-reaction')).find(b => b.textContent === lib_helpers.reactionTypeToEmoji[content]);
    return {
      ...result,
      addReaction,
      removeReaction,
      tooltip,
      button
    };
  }
  it('renders a button for each reaction, marking those the viewer chose', () => {
    let {
      container,
      button
    } = build(['HEART']);
    spec_helpers.assert.lengthOf(container.querySelectorAll('.github-ReactionPicker-reaction'), Object.keys(lib_helpers.reactionTypeToEmoji).length);
    spec_helpers.assert.isTrue(button('HEART').classList.contains('selected'));
    spec_helpers.assert.isFalse(button('THUMBS_UP').classList.contains('selected'));
  });
  it('adds a reaction, then closes the tooltip', async () => {
    let {
      addReaction,
      removeReaction,
      tooltip,
      button
    } = build();
    index.fireEvent.click(button('THUMBS_UP'));
    spec_helpers.assert.isTrue(addReaction.wasCalled);
    spec_helpers.assert.deepEqual(addReaction.mostRecentCall.args, ['THUMBS_UP']);
    spec_helpers.assert.isFalse(removeReaction.wasCalled);
    await spec_helpers.waitForCondition(() => tooltip.dispose.wasCalled, 'the tooltip to close');
  });
  it('removes a reaction, then closes the tooltip', async () => {
    let {
      addReaction,
      removeReaction,
      tooltip,
      button
    } = build(['THUMBS_DOWN']);
    index.fireEvent.click(button('THUMBS_DOWN'));
    spec_helpers.assert.deepEqual(removeReaction.mostRecentCall.args, ['THUMBS_DOWN']);
    spec_helpers.assert.isFalse(addReaction.wasCalled);
    await spec_helpers.waitForCondition(() => tooltip.dispose.wasCalled, 'the tooltip to close');
  });
  it('does not close the tooltip until the reaction is done', async () => {
    let {
      addReaction,
      tooltip,
      button
    } = build();
    let finish;
    addReaction.andReturn(new Promise(resolve => finish = resolve));
    index.fireEvent.click(button('ROCKET'));
    await Promise.resolve();
    spec_helpers.assert.isFalse(tooltip.dispose.wasCalled);
    finish();
    await spec_helpers.waitForCondition(() => tooltip.dispose.wasCalled, 'the tooltip to close');
  });
  it('copes with no tooltip showing', async () => {
    let {
      addReaction,
      button
    } = build([], null);
    index.fireEvent.click(button('LAUGH'));
    spec_helpers.assert.deepEqual(addReaction.mostRecentCall.args, ['LAUGH']);
    await Promise.resolve();
  });
});
