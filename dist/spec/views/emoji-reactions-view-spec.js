'use strict';

var index = require('../../index5.js');
var lib_views_emojiReactionsView = require('../../lib/views/emoji-reactions-view.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../index2.js');
require('../../lib/atom/tooltip.js');
require('../../lib/atom-environment.js');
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
require('../../lib/controllers/reaction-picker-controller.js');
require('../../lib/views/reaction-picker-view.js');
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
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

const group = (content, totalCount, viewerHasReacted = false) => ({
  content,
  viewerHasReacted,
  reactors: {
    totalCount
  }
});
describe('EmojiReactionsView', () => {
  function build(reactionGroups, {
    viewerCanReact = true,
    addReaction = () => {},
    removeReaction = () => {}
  } = {}) {
    let reactable = {
      id: 'issue0',
      reactionGroups,
      viewerCanReact
    };
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_emojiReactionsView.default, {
      reactable: reactable,
      addReaction: addReaction,
      removeReaction: removeReaction
    }));
    let find = selector => result.container.querySelector(selector);
    let groups = () => Array.from(result.container.querySelectorAll('.github-EmojiReactions-group'));
    let addButton = () => find('.github-EmojiReactions-add');
    return {
      ...result,
      find,
      groups,
      addButton
    };
  }
  it('renders reaction groups', () => {
    let {
      groups
    } = build([group('THUMBS_UP', 10), group('THUMBS_DOWN', 5), group('ROCKET', 42), group('EYES', 13), group('LAUGH', 0)]);
    let matching = (emoji, count) => groups().filter(g => emoji.test(g.textContent) && new RegExp(`\\b${count}\\b`).test(g.textContent));
    spec_helpers.assert.lengthOf(matching(/👍/u, 10), 1);
    spec_helpers.assert.lengthOf(matching(/👎/u, 5), 1);
    spec_helpers.assert.lengthOf(matching(/🚀/u, 42), 1);
    spec_helpers.assert.lengthOf(matching(/👀/u, 13), 1);
    spec_helpers.assert.isFalse(groups().some(g => /😆/u.test(g.textContent)));
  });
  it('gracefully skips unknown emoji', () => {
    let {
      container
    } = build([group('AVOCADO', 11)]);
    spec_helpers.assert.notMatch(container.textContent, /\b11\b/);
  });
  it("shows which reactions you've personally given", () => {
    let {
      find
    } = build([group('ROCKET', 5, true), group('EYES', 7, false)]);
    spec_helpers.assert.isTrue(find('.github-EmojiReactions-group.rocket').classList.contains('selected'));
    spec_helpers.assert.isFalse(find('.github-EmojiReactions-group.eyes').classList.contains('selected'));
  });
  it('adds a reaction to an existing emoji on click', () => {
    let addReaction = jasmine.createSpy('addReaction');
    let removeReaction = jasmine.createSpy('removeReaction');
    let {
      find
    } = build([group('THUMBS_UP', 2, false)], {
      addReaction,
      removeReaction
    });
    index.fireEvent.click(find('.github-EmojiReactions-group.thumbs_up'));
    spec_helpers.assert.deepEqual(addReaction.mostRecentCall.args, ['THUMBS_UP']);
    spec_helpers.assert.isFalse(removeReaction.wasCalled);
  });
  it('removes a reaction from an existing emoji on click', () => {
    let addReaction = jasmine.createSpy('addReaction');
    let removeReaction = jasmine.createSpy('removeReaction');
    let {
      find
    } = build([group('THUMBS_DOWN', 3, true)], {
      addReaction,
      removeReaction
    });
    index.fireEvent.click(find('.github-EmojiReactions-group.thumbs_down'));
    spec_helpers.assert.deepEqual(removeReaction.mostRecentCall.args, ['THUMBS_DOWN']);
    spec_helpers.assert.isFalse(addReaction.wasCalled);
  });
  it('disables the reaction toggle buttons if the viewer cannot react', () => {
    let {
      find
    } = build([group('THUMBS_UP', 2)], {
      viewerCanReact: false
    });
    spec_helpers.assert.isTrue(find('.github-EmojiReactions-group.thumbs_up').disabled);
  });
  it('displays an "add emoji" control if at least one reaction group is empty', () => {
    let {
      addButton
    } = build([group('THUMBS_UP', 2), group('THUMBS_DOWN', 0)]);
    spec_helpers.assert.isNotNull(addButton());
    spec_helpers.assert.isFalse(addButton().disabled);
    spec_helpers.assert.lengthOf(atom.tooltips.findTooltips(addButton()), 1);
  });
  it('displays an "add emoji" control when no reaction groups are present', () => {
    // This happens when the Reactable is optimistically rendered.
    let {
      addButton
    } = build(null);
    spec_helpers.assert.isNotNull(addButton());
    spec_helpers.assert.lengthOf(atom.tooltips.findTooltips(addButton()), 1);
  });
  it('does not display the "add emoji" control if all reaction groups are nonempty', () => {
    let {
      addButton,
      container
    } = build([group('THUMBS_UP', 1), group('THUMBS_DOWN', 1), group('ROCKET', 1), group('EYES', 1)]);
    spec_helpers.assert.isNull(addButton());
    spec_helpers.assert.isNull(container.querySelector('.github-ReactionPicker'));
  });
  it('disables the "add emoji" control if the viewer cannot react', () => {
    let {
      addButton
    } = build([group('THUMBS_UP', 1), group('THUMBS_DOWN', 0)], {
      viewerCanReact: false
    });
    spec_helpers.assert.isTrue(addButton().disabled);
  });
  it('shows the reaction picker, with your reactions selected, when "add emoji" is clicked', () => {
    let {
      addButton
    } = build([group('THUMBS_UP', 1, true), group('THUMBS_DOWN', 0)]);
    document.body.appendChild(addButton().closest('.github-EmojiReactions').parentElement);
    try {
      index.fireEvent.click(addButton());
      let picker = document.querySelector('.tooltip .github-ReactionPicker');
      spec_helpers.assert.isNotNull(picker, 'the picker shows in a tooltip');
      let selected = Array.from(picker.querySelectorAll('.github-ReactionPicker-reaction.selected'));
      spec_helpers.assert.deepEqual(selected.map(b => b.textContent), ['👍']);
    } finally {
      atom.tooltips.findTooltips(addButton()).forEach(t => t.hide());
      addButton().closest('.github-EmojiReactions').parentElement.remove();
    }
  });
});
