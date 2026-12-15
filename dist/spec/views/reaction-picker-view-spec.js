'use strict';

var index = require('../../index5.js');
var solid = require('../../solid.js');
var lib_helpers = require('../../helpers.js');
var lib_views_reactionPickerView = require('../../lib/views/reaction-picker-view.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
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
require('../../index2.js');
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

describe('ReactionPickerView', () => {
  function build({
    viewerReacted = [],
    addReactionAndClose = () => {},
    removeReactionAndClose = () => {}
  } = {}) {
    let [reacted, setReacted] = solid.createSignal(viewerReacted);
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_reactionPickerView, {
      get viewerReacted() {
        return reacted();
      },
      addReactionAndClose: addReactionAndClose,
      removeReactionAndClose: removeReactionAndClose
    }));
    let buttons = () => Array.from(result.container.querySelectorAll('.github-ReactionPicker-reaction'));
    let button = content => buttons().find(b => b.textContent.includes(lib_helpers.reactionTypeToEmoji[content]));
    let selected = () => buttons().filter(b => b.classList.contains('selected')).map(b => b.textContent);
    return {
      ...result,
      buttons,
      button,
      selected,
      setReacted
    };
  }
  it('renders a button for each known content type', () => {
    let knownTypes = Object.keys(lib_helpers.reactionTypeToEmoji);
    spec_helpers.assert.include(knownTypes, 'THUMBS_UP');
    let {
      button,
      buttons
    } = build();
    for (let contentType of knownTypes) {
      spec_helpers.assert.isDefined(button(contentType), `does not include a button for ${contentType}`);
    }
    spec_helpers.assert.lengthOf(buttons(), knownTypes.length);
  });
  it('lays the buttons out in rows of four', () => {
    let {
      container
    } = build();
    let rows = Array.from(container.querySelectorAll('.github-ReactionPicker-row'));
    let counts = rows.map(row => row.querySelectorAll('.github-ReactionPicker-reaction').length);
    spec_helpers.assert.isTrue(counts.slice(0, -1).every(count => count === 4));
    spec_helpers.assert.isTrue(counts[counts.length - 1] <= 4);
  });
  it('adds the "selected" class to buttons included in viewerReacted', () => {
    let {
      selected
    } = build({
      viewerReacted: ['THUMBS_UP', 'ROCKET']
    });
    spec_helpers.assert.sameMembers(selected(), [lib_helpers.reactionTypeToEmoji.ROCKET, lib_helpers.reactionTypeToEmoji.THUMBS_UP]);
  });
  it('updates the selection when viewerReacted changes', () => {
    let {
      selected,
      setReacted
    } = build({
      viewerReacted: ['THUMBS_UP']
    });
    setReacted(['HEART']);
    spec_helpers.assert.sameMembers(selected(), [lib_helpers.reactionTypeToEmoji.HEART]);
  });
  it('calls addReactionAndClose when clicking a reaction button', () => {
    let addReactionAndClose = jasmine.createSpy('addReactionAndClose');
    let {
      button
    } = build({
      addReactionAndClose
    });
    index.fireEvent.click(button('LAUGH'));
    spec_helpers.assert.deepEqual(addReactionAndClose.mostRecentCall.args, ['LAUGH']);
  });
  it('calls removeReactionAndClose when clicking a reaction in viewerReacted', () => {
    let addReactionAndClose = jasmine.createSpy('addReactionAndClose');
    let removeReactionAndClose = jasmine.createSpy('removeReactionAndClose');
    let {
      button
    } = build({
      viewerReacted: ['CONFUSED', 'HEART'],
      addReactionAndClose,
      removeReactionAndClose
    });
    index.fireEvent.click(button('CONFUSED'));
    spec_helpers.assert.deepEqual(removeReactionAndClose.mostRecentCall.args, ['CONFUSED']);
    spec_helpers.assert.isFalse(addReactionAndClose.wasCalled);
  });
});
