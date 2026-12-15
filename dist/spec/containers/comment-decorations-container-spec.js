'use strict';

var path = require('path');
var lib_containers_commentDecorationsContainer = require('../../lib/containers/comment-decorations-container.js');
var lib_models_endpoint = require('../../lib/models/endpoint.js');
var lib_models_githubLoginModel = require('../../lib/models/github-login-model.js');
var lib_packageConfig = require('../../lib/package-config.js');
var lib_shared_keytarStrategy = require('../../lib/shared/keytar-strategy.js');
var spec_githubFakes = require('../github-fakes.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var spec_reviewFakes = require('../review-fakes.js');
var solid = require('../../solid.js');
require('../../web.js');
require('../../index3.js');
require('../../index4.js');
require('../../lib/controllers/comment-decorations-controller.js');
require('atom');
require('../../lib/atom/commands.js');
require('../../lib/atom-environment.js');
require('../../lib/atom/gutter.js');
require('../../lib/atom/atom-text-editor.js');
require('../../helpers.js');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../package-json.js');
require('../../lib/models/author.js');
require('../../lib/models/pull-request-checkout.js');
require('../../lib/hooks/use-model-value.js');
require('../../lib/items/reviews-item.js');
require('../../lib/controllers/editor-comment-decorations-controller.js');
require('../../lib/atom/decoration.js');
require('../../index2.js');
require('../../marker.js');
require('../../lib/models/comment-position.js');
require('crypto');
require('@pulsar-edit/whats-my-line');
require('../../lib/models/patch/file.js');
require('../../lib/controllers/comment-gutter-decoration-controller.js');
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
require('../../lib/hooks/use-comment-translations.js');
require('../../use-github-client.js');
require('../../console.js');
require('../../lib/views/query-error-view.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('child_process');
require('../../lib/views/offline-view.js');
require('../../lib/atom/octicon.js');
require('../../lib/queries/keys.js');
require('../../lib/containers/aggregated-reviews-container.js');
require('../../lib/accumulators/review-comments-accumulator.js');
require('../../lib/controllers/emoji-reactions-controller.js');
require('../../lib/mutations/add-reaction.js');
require('../../lib/mutations/remove-reaction.js');
require('../../lib/views/emoji-reactions-view.js');
require('../../lib/atom/tooltip.js');
require('../../lib/controllers/reaction-picker-controller.js');
require('../../lib/views/reaction-picker-view.js');
require('../../lib/accumulators/accumulator.js');
require('../../lib/accumulators/review-summaries-accumulator.js');
require('../../moment.js');
require('../../lib/accumulators/review-threads-accumulator.js');
require('../../lib/containers/pr-patch-container.js');
require('what-the-diff');
require('../../lib/models/patch/builder.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/patch/filter.js');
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
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/git-worker.js');
require('../../lib/models/command-config.js');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/models/event-logger.js');
require('../../lib/models/repository.js');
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
require('../../index5.js');

// Port changes: the original rendered each ObserveModel/QueryRenderer stage
// by hand. These cases run the real pipeline against a local repository whose
// `origin` is on github.com and a fake GitHub, and check how far it got: which
// requests it made, and whether an open editor got comment decorations. The
// original's CommentPositioningContainer cases map to `useCommentTranslations`,
// which replaced it. "Renders nothing if there is no PR" (from the
// controller's spec) is "query result has no pull request" here.
describe('CommentDecorationsContainer', () => {
  spec_helpers.useSpecTimeout(20000);
  let repository;
  let workdir;
  let loginModel;
  let headSha;
  beforeEach(async () => {
    jasmine.useRealClock();
    spyOn(console, 'warn');
    ({
      localRepoPath: workdir
    } = await spec_helpers.setUpLocalAndRemoteRepositories('multiple-commits'));
    repository = await spec_helpers.buildRepository(workdir);
    // Pushes to (and fetches from) github.com, as far as the package can tell.
    await repository.git.exec(['remote', 'set-url', 'origin', 'git@github.com:atom/github.git']);
    repository.refresh();
    headSha = (await repository.git.exec(['rev-parse', 'HEAD'])).trim();
    loginModel = new lib_models_githubLoginModel(lib_shared_keytarStrategy.InMemoryStrategy);
  });
  let logIn = () => loginModel.setToken(lib_models_endpoint.getEndpoint('github.com').getLoginAccount(), 'good-token');
  let pullRequestNode = () => ({
    id: 'pr0',
    url: 'https://github.com/atom/github/pull/1',
    number: 1,
    headRefOid: headSha,
    headRefName: 'master',
    headRepository: {
      name: 'github',
      owner: {
        login: 'atom'
      }
    },
    repository: {
      name: 'github',
      owner: {
        login: 'atom'
      }
    }
  });
  let prResponse = nodes => ({
    data: {
      repository: nodes === null ? null : {
        ref: {
          associatedPullRequests: {
            nodes
          }
        }
      }
    }
  });
  /** One thread with one comment on line 2 of file.txt. */
  let commentOnLine2 = () => spec_reviewFakes.comment('c0', {
    path: 'file.txt',
    position: 2,
    line: 2
  });
  /** A fake GitHub that answers every stage; `overrides` replace handlers. */
  function answer(overrides = {}, rest = spec_reviewFakes.diffResponse) {
    return spec_githubFakes.fakeGithub({
      commentDecorationsContainerQuery: () => prResponse([pullRequestNode()]),
      reviewSummariesAccumulatorRefetchQuery: () => spec_reviewFakes.reviewsResponse([]),
      reviewThreadsAccumulatorQuery: () => spec_reviewFakes.threadsResponse([spec_reviewFakes.thread('t0')]),
      reviewCommentsAccumulatorQuery: vars => spec_reviewFakes.commentsResponse(String(vars.id), [commentOnLine2()]),
      ...overrides
    }, {
      rest
    });
  }
  let editor;
  async function build() {
    editor = await atom.workspace.open(path.join(workdir, 'file.txt'));
    return spec_render.renderWithPulsar(() => solid.createComponent(lib_containers_commentDecorationsContainer, {
      localRepository: repository,
      loginModel: loginModel
    }));
  }
  let decorated = () => editor.gutterWithName(lib_packageConfig.COMMENT_ICON_GUTTER) !== null;
  let settle = () => new Promise(resolve => setTimeout(resolve, 500));
  let requested = (github, name) => github.requestsFor(name).length > 0;
  describe('before reaching GitHub', () => {
    beforeEach(logIn);
    it('renders nothing while repository data is being fetched', async () => {
      let github = answer();
      spyOn(repository, 'getBranches').andReturn(new Promise(() => {}));
      await build();
      await settle();
      spec_helpers.assert.isFalse(requested(github, 'commentDecorationsContainerQuery'));
      spec_helpers.assert.isFalse(decorated());
    });
    let expectNothing = async setUp => {
      let github = answer();
      await setUp();
      repository.refresh();
      await build();
      await settle();
      spec_helpers.assert.isFalse(requested(github, 'commentDecorationsContainerQuery'));
      spec_helpers.assert.isFalse(decorated());
    };
    it('renders nothing if no GitHub remotes exist', async () => {
      await expectNothing(() => repository.git.exec(['remote', 'set-url', 'origin', 'git@somewhere.com:atom/github.git']));
    });
    it('renders nothing if no head branch is present', async () => {
      await expectNothing(() => repository.git.exec(['checkout', '--detach']));
    });
    it('renders nothing if the head branch has no push upstream', async () => {
      await expectNothing(async () => {
        await repository.git.exec(['checkout', '-b', 'local-only']);
      });
    });
    it('renders nothing if the push remote is invalid', async () => {
      await expectNothing(() => repository.git.exec(['config', 'branch.master.pushRemote', 'nope']));
    });
    it('renders nothing if the push remote is not a GitHub remote', async () => {
      await expectNothing(async () => {
        await repository.git.exec(['remote', 'add', 'elsewhere', 'git@elsewhere.com:atom/github.git']);
        await repository.git.exec(['config', 'branch.master.pushRemote', 'elsewhere']);
      });
    });
  });
  describe('when GitHub remote exists', () => {
    it('renders nothing if token is UNAUTHENTICATED', async () => {
      spyOn(loginModel, 'getToken').andReturn(Promise.resolve(lib_shared_keytarStrategy.UNAUTHENTICATED));
      let github = answer();
      await build();
      await settle();
      spec_helpers.assert.isFalse(requested(github, 'commentDecorationsContainerQuery'));
    });
    it('renders nothing if token is INSUFFICIENT', async () => {
      spyOn(loginModel, 'getToken').andReturn(Promise.resolve(lib_shared_keytarStrategy.INSUFFICIENT));
      let github = answer();
      await build();
      await settle();
      spec_helpers.assert.isFalse(requested(github, 'commentDecorationsContainerQuery'));
    });
    describe('with a working token', () => {
      beforeEach(logIn);
      it('makes a query', async () => {
        let github = answer();
        await build();
        await spec_helpers.waitForCondition(() => requested(github, 'commentDecorationsContainerQuery'), 'the query');
        let {
          variables,
          headers
        } = github.requestsFor('commentDecorationsContainerQuery')[0];
        spec_helpers.assert.deepEqual([variables.headOwner, variables.headName, variables.headRef], ['atom', 'github', 'refs/heads/master']);
        spec_helpers.assert.strictEqual(headers.get('Authorization'), 'Bearer good-token');
      });
      it('renders nothing if query errors', async () => {
        let github = answer({
          commentDecorationsContainerQuery: () => ({
            errors: [{
              message: 'oh no'
            }]
          })
        });
        await build();
        await spec_helpers.waitForCondition(() => requested(github, 'commentDecorationsContainerQuery'), 'the query');
        await settle();
        spec_helpers.assert.isFalse(requested(github, 'reviewThreadsAccumulatorQuery'));
        spec_helpers.assert.isFalse(decorated());
      });
      it('renders nothing if query is loading', async () => {
        let github = answer({
          commentDecorationsContainerQuery: () => new Promise(() => {})
        });
        await build();
        await settle();
        spec_helpers.assert.isFalse(requested(github, 'reviewThreadsAccumulatorQuery'));
        spec_helpers.assert.isFalse(decorated());
      });
      it('renders nothing if query result does not include repository', async () => {
        let github = answer({
          commentDecorationsContainerQuery: () => prResponse(null)
        });
        await build();
        await settle();
        spec_helpers.assert.isFalse(requested(github, 'reviewThreadsAccumulatorQuery'));
      });
      it('renders nothing if query result does not include repository ref', async () => {
        let github = answer({
          commentDecorationsContainerQuery: () => ({
            data: {
              repository: {
                ref: null
              }
            }
          })
        });
        await build();
        await settle();
        spec_helpers.assert.isFalse(requested(github, 'reviewThreadsAccumulatorQuery'));
      });
      it('renders nothing if query result has no pull request', async () => {
        let github = answer({
          commentDecorationsContainerQuery: () => prResponse([])
        });
        await build();
        await settle();
        spec_helpers.assert.isFalse(requested(github, 'reviewThreadsAccumulatorQuery'));
      });
      it('aggregates reviews if the result includes a pull request', async () => {
        let github = answer();
        await build();
        await spec_helpers.waitForCondition(() => requested(github, 'reviewThreadsAccumulatorQuery'), 'the review threads');
      });
      it("renders nothing if there's an error aggregating reviews", async () => {
        let github = answer({
          reviewThreadsAccumulatorQuery: () => ({
            errors: [{
              message: "It's not DNS"
            }]
          })
        });
        await build();
        await spec_helpers.waitForCondition(() => requested(github, 'reviewThreadsAccumulatorQuery'), 'the review threads');
        await settle();
        spec_helpers.assert.lengthOf(github.restRequests, 0);
        spec_helpers.assert.isFalse(decorated());
      });
      it('renders nothing if there are no review comment threads', async () => {
        let github = answer({
          reviewThreadsAccumulatorQuery: () => spec_reviewFakes.threadsResponse([])
        });
        await build();
        await spec_helpers.waitForCondition(() => requested(github, 'reviewThreadsAccumulatorQuery'), 'the review threads');
        await settle();
        spec_helpers.assert.lengthOf(github.restRequests, 0);
        spec_helpers.assert.isFalse(decorated());
      });
      it('loads the patch once there is at least one loaded review comment thread', async () => {
        let github = answer();
        await build();
        await spec_helpers.waitForCondition(() => github.restRequests.length > 0, 'the patch');
        spec_helpers.assert.include(github.restRequests[0], '/repos/atom/github/pulls/1');
      });
      it('renders nothing if patch cannot be fetched', async () => {
        let github = answer({}, () => new Response('nope', {
          status: 500
        }));
        await build();
        await spec_helpers.waitForCondition(() => github.restRequests.length > 0, 'the patch');
        await settle();
        spec_helpers.assert.isFalse(decorated());
      });
      it('renders nothing while the comment positions are being calculated', async () => {
        let getDiffsForCommit = spyOn(repository, 'getDiffsForFilePath').andReturn(new Promise(() => {}));
        let github = answer();
        await build();
        await spec_helpers.waitForCondition(() => github.restRequests.length > 0, 'the patch');
        await settle();
        spec_helpers.assert.isTrue(getDiffsForCommit.wasCalled, 'positions are being calculated');
        // No comment is placed until its file's local changes are known.
        spec_helpers.assert.lengthOf(editor.getLineDecorations({
          class: 'github-editorCommentHighlight'
        }), 0);
        spec_helpers.assert.lengthOf(editor.getDecorations({
          type: 'gutter'
        }), 0);
      });
      it('renders a CommentDecorationsController with all of the results once comment positions arrive', async () => {
        answer();
        await build();
        await spec_helpers.waitForCondition(() => decorated(), 'the decorations');
        let rows = editor.getLineDecorations({
          class: 'github-editorCommentHighlight'
        }).map(d => d.getMarker().getBufferRange().start.row);
        spec_helpers.assert.deepEqual(rows, [1]);
      });
    });
  });
});
