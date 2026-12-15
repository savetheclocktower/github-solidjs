'use strict';

var lib_items_reviewsItem = require('../../lib/items/reviews-item.js');
var lib_items_reviewsItemView = require('../../lib/items/reviews-item-view.js');
var lib_models_endpoint = require('../../lib/models/endpoint.js');
var lib_models_githubLoginModel = require('../../lib/models/github-login-model.js');
var lib_models_workdirContextPool = require('../../lib/models/workdir-context-pool.js');
var lib_packageConfig = require('../../lib/package-config.js');
var lib_shared_keytarStrategy = require('../../lib/shared/keytar-strategy.js');
var spec_githubFakes = require('../github-fakes.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../package-json.js');
require('../../lib/models/repository.js');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('../../index4.js');
require('../../lib/action-pipeline.js');
require('../../composite-git-strategy.js');
require('os');
require('../../lib/async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../helpers.js');
require('atom');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/models/author.js');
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
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../web.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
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
require('../../lib/models/event-logger.js');
require('../../lib/models/repository-states/too-large.js');
require('../../lib/models/repository-states/untrusted-config.js');
require('../../lib/models/repository-states/untrusted.js');
require('../../lib/models/repository-states/untrusted-owner.js');
require('../../lib/containers/reviews-container.js');
require('../../index3.js');
require('../../lib/controllers/reviews-controller.js');
require('../../lib/atom-environment.js');
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
require('../../use-github-client.js');
require('../../lib/views/query-error-view.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('../../lib/views/offline-view.js');
require('../../lib/items/issueish-detail-item.js');
require('../../lib/mutations/add-pr-review-comment.js');
require('../../lib/controllers/emoji-reactions-controller.js');
require('../../lib/mutations/add-reaction.js');
require('../../lib/mutations/remove-reaction.js');
require('../../lib/views/emoji-reactions-view.js');
require('../../lib/atom/tooltip.js');
require('../../lib/controllers/reaction-picker-controller.js');
require('../../lib/views/reaction-picker-view.js');
require('../../lib/queries/keys.js');
require('../../lib/mutations/delete-pr-review.js');
require('../../lib/mutations/delete-pr-review-comment.js');
require('../../lib/mutations/resolve-review-thread.js');
require('../../lib/mutations/submit-pr-review.js');
require('../../lib/mutations/unresolve-review-thread.js');
require('../../lib/mutations/update-pr-review-comment.js');
require('../../lib/mutations/update-pr-review-summary.js');
require('../../lib/views/reviews-view.js');
require('../../lib/atom/atom-text-editor.js');
require('../../lib/atom/commands.js');
require('../../lib/models/comment-position.js');
require('@pulsar-edit/whats-my-line');
require('../../lib/models/review-state.js');
require('../../lib/controllers/pr-checkout-controller.js');
require('../../lib/models/enableable-operation.js');
require('../../lib/models/pull-request-checkout.js');
require('../../lib/views/actionable-review-view.js');
require('../../lib/atom/menu-context.js');
require('../../lib/views/checkout-button.js');
require('../../lib/views/github-dotcom-markdown.js');
require('../../lib/items/issueish-tooltip-item.js');
require('../../lib/containers/issueish-tooltip-container.js');
require('../../lib/items/user-mention-tooltip-item.js');
require('../../lib/views/issueish-link.js');
require('../../lib/views/patch-preview-view.js');
require('../../lib/atom/decoration.js');
require('../../marker.js');
require('../../lib/atom/gutter.js');
require('../../lib/hooks/use-config.js');
require('../../lib/hooks/use-model-value.js');
require('../../lib/views/review-comment-view.js');
require('../../lib/views/time-ago.js');
require('../../moment.js');
require('../../lib/hooks/use-comment-translations.js');
require('../../lib/hooks/use-github-login.js');
require('../../lib/views/loading-view.js');
require('../../lib/containers/aggregated-reviews-container.js');
require('../../lib/accumulators/review-comments-accumulator.js');
require('../../lib/accumulators/accumulator.js');
require('../../lib/accumulators/review-summaries-accumulator.js');
require('../../lib/accumulators/review-threads-accumulator.js');
require('../../lib/containers/pr-patch-container.js');
require('../../lib/models/patch/filter.js');
require('../../compare-sets.js');
require('../../lib/models/workdir-context.js');
require('../../lib/models/conflicts/resolution-progress.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/solid-setup.js');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../utils.js');
require('../../index5.js');

// Port changes: the item is a plain class built from its URI; its view finds
// the repository (checked here through the pool). Every item serializes to
// the package's one `PaneItem` deserializer, which rebuilds it from the URI.
describe('ReviewsItem', () => {
  let params = {
    host: 'github.com',
    owner: 'atom',
    repo: 'github',
    number: 1848,
    workdir: '/some/workdir'
  };
  let build = (overrides = {}) => new lib_items_reviewsItem(lib_items_reviewsItem.buildURI({
    ...params,
    ...overrides
  }));
  it('constructs and opens the correct URI', async () => {
    jasmine.useRealClock();
    let sub = atom.workspace.addOpener(uri => lib_items_reviewsItem.matches(uri) ? new lib_items_reviewsItem(uri) : undefined);
    let item = await atom.workspace.open(lib_items_reviewsItem.buildURI(params));
    spec_helpers.assert.isTrue(item instanceof lib_items_reviewsItem);
    spec_helpers.assert.strictEqual(item.owner, 'atom');
    spec_helpers.assert.strictEqual(item.repo, 'github');
    spec_helpers.assert.strictEqual(item.number, 1848);
    sub.dispose();
  });
  describe('finding its repository', () => {
    let pool;
    beforeEach(() => {
      jasmine.useRealClock();
      spyOn(console, 'warn'); // InMemoryStrategy warns that it's in use.
      spec_githubFakes.fakeGithub();
      pool = new lib_models_workdirContextPool({
        window,
        workspace: atom.workspace
      });
    });
    afterEach(() => pool.clear());
    async function render(item) {
      // Logged in, so the container gets as far as reading the repository.
      let loginModel = new lib_models_githubLoginModel(lib_shared_keytarStrategy.InMemoryStrategy);
      await loginModel.setToken(lib_models_endpoint.getEndpoint('github.com').getLoginAccount(), 'good-token');
      spec_render.renderWithPulsar(() => solid.createComponent(lib_items_reviewsItemView, {
        item: item,
        workdirContextPool: pool,
        loginModel: loginModel
      }));
    }
    it('locates the repository from the context pool', async () => {
      let workdir = await spec_helpers.cloneRepository();
      let repository = pool.add(workdir).getRepository();
      let add = spyOn(pool, 'add').andCallThrough();
      await render(build({
        workdir
      }));
      await spec_helpers.waitForCondition(() => add.wasCalled, 'the view looks up its repository');
      spec_helpers.assert.strictEqual(add.mostRecentCall.args[0], workdir);
      spec_helpers.assert.strictEqual(pool.getContext(workdir).getRepository(), repository);
    });
    it('uses an absent repository if no workdir is provided', async () => {
      let add = spyOn(pool, 'add').andCallThrough();
      await render(build({
        workdir: null
      }));
      await new Promise(resolve => setTimeout(resolve, 100));
      spec_helpers.assert.isFalse(add.wasCalled);
    });
  });
  it('returns a title containing the pull request number', () => {
    spec_helpers.assert.strictEqual(build({
      number: 1234
    }).getTitle(), 'Reviews #1234');
  });
  it('may be destroyed once', () => {
    let item = build();
    let callback = jasmine.createSpy('callback');
    let sub = item.onDidDestroy(callback);
    item.destroy();
    item.destroy();
    spec_helpers.assert.strictEqual(callback.callCount, 1);
    sub.dispose();
  });
  it('serializes itself so that it can be rebuilt from its URI', () => {
    let item = build({
      host: 'github.horse',
      owner: 'atom',
      repo: 'atom',
      number: 12,
      workdir: '/here'
    });
    spec_helpers.assert.deepEqual(item.serialize(), {
      deserializer: `${lib_packageConfig.PACKAGE_NAME}:PaneItem`,
      uri: 'atomx-github-solidjs://reviews/github.horse/atom/atom/12?workdir=%2Fhere'
    });
    let copy = new lib_items_reviewsItem(item.serialize().uri);
    spec_helpers.assert.strictEqual(copy.host, 'github.horse');
    spec_helpers.assert.strictEqual(copy.number, 12);
    spec_helpers.assert.strictEqual(copy.getWorkingDirectory(), '/here');
  });
  it('jumps to thread', () => {
    let item = build();
    spec_helpers.assert.isNull(item.getInitialThreadId());
    item.jumpToThread('an-id');
    spec_helpers.assert.strictEqual(item.getInitialThreadId(), 'an-id');
    // Jumping to the same thread again still ends on it (clearing first, so
    // the view scrolls again).
    item.jumpToThread('an-id');
    spec_helpers.assert.strictEqual(item.getInitialThreadId(), 'an-id');
  });
});
