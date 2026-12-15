'use strict';

var index = require('../../index5.js');
var solid = require('../../solid.js');
var lib_controllers_emojiReactionsController = require('../../lib/controllers/emoji-reactions-controller.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var spec_githubFakes = require('../github-fakes.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
require('../../lib/mutations/add-reaction.js');
require('../../index3.js');
require('../../console.js');
require('../../lib/views/query-error-view.js');
require('../../lib/atom-environment.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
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
require('../../lib/shared/keytar-strategy.js');
require('child_process');
require('../../lib/views/offline-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/mutations/remove-reaction.js');
require('../../lib/views/emoji-reactions-view.js');
require('../../lib/atom/tooltip.js');
require('../../lib/controllers/reaction-picker-controller.js');
require('../../lib/views/reaction-picker-view.js');
require('../../lib/solid-setup.js');
require('@electron/remote');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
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

const group = (content, totalCount, viewerHasReacted = false) => ({
  content,
  viewerHasReacted,
  reactors: {
    totalCount
  }
});
function reactable(id, reactionGroups) {
  return {
    id,
    reactionGroups,
    viewerCanReact: true
  };
}
const subjectResponse = (field, reactionGroups) => () => ({
  data: {
    [field]: {
      subject: {
        reactionGroups
      }
    }
  }
});
describe('EmojiReactionsController', () => {
  beforeEach(() => {
    jasmine.useRealClock();
  });
  function build(initial) {
    let [current, setCurrent] = solid.createSignal(initial);
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_hooks_useGithubClient.GithubClientProvider, {
      token: "good-token",
      get children() {
        return solid.createComponent(lib_controllers_emojiReactionsController.default, {
          get reactable() {
            return current();
          }
        });
      }
    }));
    let button = content => result.container.querySelector(`.github-EmojiReactions-group.${content.toLowerCase()}`);
    let count = content => button(content)?.textContent.trim().split(/\s+/).pop();
    return {
      ...result,
      button,
      count,
      setReactable: setCurrent
    };
  }
  it('renders the reactable’s reaction groups', () => {
    spec_githubFakes.fakeGithub();
    let {
      button,
      count
    } = build(reactable('issue0', [group('ROCKET', 2), group('EYES', 1, true)]));
    spec_helpers.assert.strictEqual(count('ROCKET'), '2');
    spec_helpers.assert.isFalse(button('ROCKET').classList.contains('selected'));
    spec_helpers.assert.isTrue(button('EYES').classList.contains('selected'));
  });
  describe('adding a reaction', () => {
    it('fires the add reaction mutation and shows the updated groups', async () => {
      let github = spec_githubFakes.fakeGithub({
        addReactionMutation: subjectResponse('addReaction', [group('ROCKET', 2, true)])
      });
      let addError = spyOn(atom.notifications, 'addError');
      let {
        button,
        count
      } = build(reactable('issue0', [group('ROCKET', 1)]));
      index.fireEvent.click(button('ROCKET'));
      await spec_helpers.waitForCondition(() => count('ROCKET') === '2', 'the updated count');
      spec_helpers.assert.deepEqual(github.requestsFor('addReactionMutation')[0].variables, {
        input: {
          subjectId: 'issue0',
          content: 'ROCKET'
        }
      });
      spec_helpers.assert.isTrue(button('ROCKET').classList.contains('selected'));
      spec_helpers.assert.isFalse(addError.wasCalled);
    });
    it('reports errors encountered', async () => {
      spec_githubFakes.fakeGithub({
        addReactionMutation: () => ({
          errors: [{
            message: 'oh no'
          }]
        })
      });
      let addError = spyOn(atom.notifications, 'addError');
      let {
        button,
        count
      } = build(reactable('issue1', [group('EYES', 1)]));
      index.fireEvent.click(button('EYES'));
      await spec_helpers.waitForCondition(() => addError.wasCalled, 'the error notification');
      let [message, options] = addError.mostRecentCall.args;
      spec_helpers.assert.strictEqual(message, 'Unable to add reaction emoji');
      spec_helpers.assert.include(options.detail, 'oh no');
      spec_helpers.assert.strictEqual(count('EYES'), '1');
    });
  });
  describe('removing a reaction', () => {
    it('fires the remove reaction mutation and shows the updated groups', async () => {
      let github = spec_githubFakes.fakeGithub({
        removeReactionMutation: subjectResponse('removeReaction', [group('THUMBS_DOWN', 1, false), group('ROCKET', 1)])
      });
      let addError = spyOn(atom.notifications, 'addError');
      let {
        button,
        count
      } = build(reactable('issue0', [group('THUMBS_DOWN', 2, true), group('ROCKET', 1)]));
      index.fireEvent.click(button('THUMBS_DOWN'));
      await spec_helpers.waitForCondition(() => count('THUMBS_DOWN') === '1', 'the updated count');
      spec_helpers.assert.deepEqual(github.requestsFor('removeReactionMutation')[0].variables, {
        input: {
          subjectId: 'issue0',
          content: 'THUMBS_DOWN'
        }
      });
      spec_helpers.assert.isFalse(button('THUMBS_DOWN').classList.contains('selected'));
      spec_helpers.assert.isFalse(addError.wasCalled);
    });
    it('reports errors encountered', async () => {
      spec_githubFakes.fakeGithub({
        removeReactionMutation: () => ({
          errors: [{
            message: 'wtf'
          }]
        })
      });
      let addError = spyOn(atom.notifications, 'addError');
      let {
        button
      } = build(reactable('issue1', [group('CONFUSED', 1, true)]));
      index.fireEvent.click(button('CONFUSED'));
      await spec_helpers.waitForCondition(() => addError.wasCalled, 'the error notification');
      let [message, options] = addError.mostRecentCall.args;
      spec_helpers.assert.strictEqual(message, 'Unable to remove reaction emoji');
      spec_helpers.assert.include(options.detail, 'wtf');
    });
  });
  it('drops the mutation’s groups once the reactable is replaced', async () => {
    spec_githubFakes.fakeGithub({
      addReactionMutation: subjectResponse('addReaction', [group('ROCKET', 2, true)])
    });
    let {
      button,
      count,
      setReactable
    } = build(reactable('issue0', [group('ROCKET', 1)]));
    index.fireEvent.click(button('ROCKET'));
    await spec_helpers.waitForCondition(() => count('ROCKET') === '2', 'the updated count');
    setReactable(reactable('issue0', [group('ROCKET', 5, true)]));
    spec_helpers.assert.strictEqual(count('ROCKET'), '5');
  });
});
