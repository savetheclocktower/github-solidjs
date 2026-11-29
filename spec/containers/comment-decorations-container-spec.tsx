import { TextEditor } from 'atom';
import path from 'path';

import CommentDecorationsContainer from '../../lib/containers/comment-decorations-container';
import { getEndpoint } from '../../lib/models/endpoint';
import GitHubLoginModel from '../../lib/models/github-login-model';
import Repository from '../../lib/models/repository';
import { COMMENT_ICON_GUTTER } from '../../lib/package-config';
import { InMemoryStrategy, INSUFFICIENT, UNAUTHENTICATED } from '../../lib/shared/keytar-strategy';

import { fakeGithub } from '../github-fakes';
import { assert, buildRepository, setUpLocalAndRemoteRepositories, useSpecTimeout, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';
import { comment, commentsResponse, diffResponse, page, reviewsResponse, thread, threadsResponse } from '../review-fakes';

// Port changes: the original rendered each ObserveModel/QueryRenderer stage
// by hand. These cases run the real pipeline against a local repository whose
// `origin` is on github.com and a fake GitHub, and check how far it got: which
// requests it made, and whether an open editor got comment decorations. The
// original's CommentPositioningContainer cases map to `useCommentTranslations`,
// which replaced it. "Renders nothing if there is no PR" (from the
// controller's spec) is "query result has no pull request" here.

describe('CommentDecorationsContainer', () => {
  useSpecTimeout(20000);

  let repository: Repository;
  let workdir: string;
  let loginModel: GitHubLoginModel;
  let headSha: string;

  beforeEach(async () => {
    jasmine.useRealClock();
    spyOn(console, 'warn');
    ({ localRepoPath: workdir } = await setUpLocalAndRemoteRepositories('multiple-commits'));
    repository = await buildRepository(workdir);
    // Pushes to (and fetches from) github.com, as far as the package can tell.
    await repository.git.exec(['remote', 'set-url', 'origin', 'git@github.com:atom/github.git']);
    repository.refresh();
    headSha = (await repository.git.exec(['rev-parse', 'HEAD'])).trim();
    loginModel = new GitHubLoginModel(InMemoryStrategy);
  });

  let logIn = () => loginModel.setToken(getEndpoint('github.com').getLoginAccount(), 'good-token');

  let pullRequestNode = () => ({
    id: 'pr0',
    url: 'https://github.com/atom/github/pull/1',
    number: 1,
    headRefOid: headSha,
    headRefName: 'master',
    headRepository: { name: 'github', owner: { login: 'atom' } },
    repository: { name: 'github', owner: { login: 'atom' } }
  });
  let prResponse = (nodes: object[] | null) => ({
    data: { repository: nodes === null ? null : { ref: { associatedPullRequests: { nodes } } } }
  });
  /** One thread with one comment on line 2 of file.txt. */
  let commentOnLine2 = () => comment('c0', { path: 'file.txt', position: 2, line: 2 });

  /** A fake GitHub that answers every stage; `overrides` replace handlers. */
  function answer(overrides: Record<string, (vars: Record<string, unknown>) => unknown> = {}, rest = diffResponse) {
    return fakeGithub(
      {
        commentDecorationsContainerQuery: () => prResponse([pullRequestNode()]),
        reviewSummariesAccumulatorRefetchQuery: () => reviewsResponse([]),
        reviewThreadsAccumulatorQuery: () => threadsResponse([thread('t0')]),
        reviewCommentsAccumulatorQuery: (vars: Record<string, unknown>) => commentsResponse(String(vars.id), [commentOnLine2()]),
        ...overrides
      } as never,
      { rest }
    );
  }

  let editor: TextEditor;
  async function build() {
    editor = (await atom.workspace.open(path.join(workdir, 'file.txt'))) as TextEditor;
    return renderWithPulsar(() => <CommentDecorationsContainer localRepository={repository} loginModel={loginModel} />);
  }
  let decorated = () => editor.gutterWithName(COMMENT_ICON_GUTTER) !== null;
  let settle = () => new Promise((resolve) => setTimeout(resolve, 500));
  let requested = (github: ReturnType<typeof fakeGithub>, name: string) => github.requestsFor(name).length > 0;

  describe('before reaching GitHub', () => {
    beforeEach(logIn);

    it('renders nothing while repository data is being fetched', async () => {
      let github = answer();
      spyOn(repository, 'getBranches').andReturn(new Promise(() => {}) as never);
      await build();
      await settle();
      assert.isFalse(requested(github, 'commentDecorationsContainerQuery'));
      assert.isFalse(decorated());
    });

    let expectNothing = async (setUp: () => Promise<unknown>) => {
      let github = answer();
      await setUp();
      repository.refresh();
      await build();
      await settle();
      assert.isFalse(requested(github, 'commentDecorationsContainerQuery'));
      assert.isFalse(decorated());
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
      spyOn(loginModel, 'getToken').andReturn(Promise.resolve(UNAUTHENTICATED) as never);
      let github = answer();
      await build();
      await settle();
      assert.isFalse(requested(github, 'commentDecorationsContainerQuery'));
    });

    it('renders nothing if token is INSUFFICIENT', async () => {
      spyOn(loginModel, 'getToken').andReturn(Promise.resolve(INSUFFICIENT) as never);
      let github = answer();
      await build();
      await settle();
      assert.isFalse(requested(github, 'commentDecorationsContainerQuery'));
    });

    describe('with a working token', () => {
      beforeEach(logIn);

      it('makes a query', async () => {
        let github = answer();
        await build();
        await waitForCondition(() => requested(github, 'commentDecorationsContainerQuery'), 'the query');
        let { variables, headers } = github.requestsFor('commentDecorationsContainerQuery')[0];
        assert.deepEqual([variables.headOwner, variables.headName, variables.headRef], ['atom', 'github', 'refs/heads/master']);
        assert.strictEqual(headers.get('Authorization'), 'Bearer good-token');
      });

      it('renders nothing if query errors', async () => {
        let github = answer({ commentDecorationsContainerQuery: () => ({ errors: [{ message: 'oh no' }] }) });
        await build();
        await waitForCondition(() => requested(github, 'commentDecorationsContainerQuery'), 'the query');
        await settle();
        assert.isFalse(requested(github, 'reviewThreadsAccumulatorQuery'));
        assert.isFalse(decorated());
      });

      it('renders nothing if query is loading', async () => {
        let github = answer({ commentDecorationsContainerQuery: () => new Promise(() => {}) });
        await build();
        await settle();
        assert.isFalse(requested(github, 'reviewThreadsAccumulatorQuery'));
        assert.isFalse(decorated());
      });

      it('renders nothing if query result does not include repository', async () => {
        let github = answer({ commentDecorationsContainerQuery: () => prResponse(null) });
        await build();
        await settle();
        assert.isFalse(requested(github, 'reviewThreadsAccumulatorQuery'));
      });

      it('renders nothing if query result does not include repository ref', async () => {
        let github = answer({ commentDecorationsContainerQuery: () => ({ data: { repository: { ref: null } } }) });
        await build();
        await settle();
        assert.isFalse(requested(github, 'reviewThreadsAccumulatorQuery'));
      });

      it('renders nothing if query result has no pull request', async () => {
        let github = answer({ commentDecorationsContainerQuery: () => prResponse([]) });
        await build();
        await settle();
        assert.isFalse(requested(github, 'reviewThreadsAccumulatorQuery'));
      });

      it('aggregates reviews if the result includes a pull request', async () => {
        let github = answer();
        await build();
        await waitForCondition(() => requested(github, 'reviewThreadsAccumulatorQuery'), 'the review threads');
      });

      it("renders nothing if there's an error aggregating reviews", async () => {
        let github = answer({ reviewThreadsAccumulatorQuery: () => ({ errors: [{ message: "It's not DNS" }] }) });
        await build();
        await waitForCondition(() => requested(github, 'reviewThreadsAccumulatorQuery'), 'the review threads');
        await settle();
        assert.lengthOf(github.restRequests, 0);
        assert.isFalse(decorated());
      });

      it('renders nothing if there are no review comment threads', async () => {
        let github = answer({ reviewThreadsAccumulatorQuery: () => threadsResponse([]) });
        await build();
        await waitForCondition(() => requested(github, 'reviewThreadsAccumulatorQuery'), 'the review threads');
        await settle();
        assert.lengthOf(github.restRequests, 0);
        assert.isFalse(decorated());
      });

      it('loads the patch once there is at least one loaded review comment thread', async () => {
        let github = answer();
        await build();
        await waitForCondition(() => github.restRequests.length > 0, 'the patch');
        assert.include(github.restRequests[0], '/repos/atom/github/pulls/1');
      });

      it('renders nothing if patch cannot be fetched', async () => {
        let github = answer({}, () => new Response('nope', { status: 500 }));
        await build();
        await waitForCondition(() => github.restRequests.length > 0, 'the patch');
        await settle();
        assert.isFalse(decorated());
      });

      it('renders nothing while the comment positions are being calculated', async () => {
        let getDiffsForCommit = spyOn(repository, 'getDiffsForFilePath').andReturn(new Promise(() => {}) as never);
        let github = answer();
        await build();
        await waitForCondition(() => github.restRequests.length > 0, 'the patch');
        await settle();
        assert.isTrue(getDiffsForCommit.wasCalled, 'positions are being calculated');
        // No comment is placed until its file's local changes are known.
        assert.lengthOf(editor.getLineDecorations({ class: 'github-editorCommentHighlight' } as never), 0);
        assert.lengthOf(editor.getDecorations({ type: 'gutter' } as never), 0);
      });

      it('renders a CommentDecorationsController with all of the results once comment positions arrive', async () => {
        answer();
        await build();
        await waitForCondition(() => decorated(), 'the decorations');
        let rows = editor
          .getLineDecorations({ class: 'github-editorCommentHighlight' } as never)
          .map((d) => d.getMarker().getBufferRange().start.row);
        assert.deepEqual(rows, [1]);
      });
    });
  });
});
