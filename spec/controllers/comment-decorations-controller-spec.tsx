import { TextEditor } from 'atom';
import fs from 'fs-extra';
import path from 'path';
import temp from 'temp';

import CommentDecorationsController from '../../lib/controllers/comment-decorations-controller';
import ReviewsItem from '../../lib/items/reviews-item';
import Branch from '../../lib/models/branch';
import BranchSet from '../../lib/models/branch-set';
import { getEndpoint } from '../../lib/models/endpoint';
import Remote from '../../lib/models/remote';
import RemoteSet from '../../lib/models/remote-set';
import { commandName, COMMENT_ICON_GUTTER } from '../../lib/package-config';

import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';
import { comment, thread } from '../review-fakes';

// Port changes: the controller takes the one pull request its container
// found, so "returns empty render when there is no PR" lives in the container
// spec. Each EditorCommentDecorationsController is detected by its gutter and
// comment highlights in the editor.

type Props = Parameters<typeof CommentDecorationsController>[0];

describe('CommentDecorationsController', () => {
  let workdir: string;

  beforeEach(async () => {
    jasmine.useRealClock();
    workdir = temp.mkdirSync('comment-decorations-');
    for (let name of ['file0.txt', 'file1.txt', 'file2.txt', 'another-unrelated-file.txt']) {
      await fs.writeFile(path.join(workdir, name), Array.from({ length: 20 }, (_, i) => `line ${i}`).join('\n'));
    }
  });

  let origin = new Remote('origin', 'git@github.com:owner/repo.git');
  let upstream = Branch.createRemoteTracking('refs/remotes/origin/featureBranch', 'origin', 'refs/heads/featureBranch');
  let pullRequest = (overrides: object = {}) => ({
    id: 'pr0',
    url: 'https://github.com/owner/repo/pull/100',
    number: 100,
    headRefOid: '0000',
    headRefName: 'featureBranch',
    headRepository: { name: 'repo', owner: { login: 'owner' } },
    repository: { name: 'repo', owner: { login: 'owner' } },
    ...overrides
  });
  let threadOn = (id: string, file: string, line: number, overrides: object = {}) => ({
    thread: thread(`t${id}`),
    comments: [comment(id, { path: file, position: line, line, ...overrides })]
  });
  let defaultThreads = () => [
    threadOn('0', 'file0.txt', 2),
    threadOn('1', 'file1.txt', 15),
    threadOn('2', 'file2.txt', 7),
    threadOn('3', 'file2.txt', 10)
  ];

  function build(overrides: Partial<Props> = {}) {
    return renderWithPulsar(() => (
      <CommentDecorationsController
        endpoint={getEndpoint('github.com')}
        owner="owner"
        repo="repo"
        pullRequest={pullRequest() as never}
        repoData={{
          branches: new BranchSet([new Branch('featureBranch', upstream, upstream, true)] as never),
          remotes: new RemoteSet([origin]),
          currentRemote: origin,
          workingDirectoryPath: workdir
        }}
        commentThreads={defaultThreads() as never}
        commentTranslations={new Map()}
        {...overrides}
      />
    ));
  }
  let open = async (name: string) => (await atom.workspace.open(path.join(workdir, name))) as TextEditor;
  let hasGutter = (editor: TextEditor) => editor.gutterWithName(COMMENT_ICON_GUTTER) !== null;

  describe('renders EditorCommentDecorationsController and Gutter', () => {
    let editor0: TextEditor;
    let editor1: TextEditor;
    let editor2: TextEditor;

    beforeEach(async () => {
      editor0 = await open('file0.txt');
      editor1 = await open('another-unrelated-file.txt');
      editor2 = await open('file1.txt');
      build();
    });

    it('a pair per matching opened editor', () => {
      assert.isTrue(hasGutter(editor0));
      assert.isTrue(hasGutter(editor2));
      assert.isFalse(hasGutter(editor1));
    });

    it('updates its children as editor panes get created', async () => {
      let editor3 = await open('file2.txt');
      await waitForCondition(() => hasGutter(editor3), 'the new gutter');
    });

    it('updates its children as editor panes get destroyed', async () => {
      (atom.workspace.getActivePaneItem() as TextEditor).destroy();
      await waitForCondition(() => atom.workspace.getTextEditors().length === 2, 'the editor closed');
      assert.isTrue(hasGutter(editor0));
      assert.isTrue(editor2.isDestroyed());
    });
  });

  describe('returns empty render', () => {
    it('when PR is not checked out', async () => {
      let editor = await open('file0.txt');
      build({ pullRequest: pullRequest({ headRefName: 'wrongBranch' }) as never });
      assert.isFalse(hasGutter(editor));
    });

    it('when a repository has been deleted', async () => {
      let editor = await open('file0.txt');
      build({ pullRequest: pullRequest({ headRepository: null }) as never });
      assert.isFalse(hasGutter(editor));
    });
  });

  it('skips comment thread with only minimized comments', async () => {
    let editor0 = await open('file0.txt');
    let editor1 = await open('file1.txt');
    build({
      commentThreads: [
        {
          thread: thread('t0'),
          comments: [
            comment('0', { path: 'file0.txt', position: 2, isMinimized: true }),
            comment('2', { path: 'file0.txt', position: 2, isMinimized: true })
          ]
        },
        threadOn('1', 'file1.txt', 15)
      ] as never
    });
    assert.isFalse(hasGutter(editor0));
    assert.isTrue(hasGutter(editor1));
  });

  describe('opening the reviews tab with a command', () => {
    it('opens the correct tab', () => {
      let workspaceOpen = spyOn(atom.workspace, 'open').andReturn(Promise.resolve({}) as never);
      build({ endpoint: getEndpoint('github.enterprise.horse'), owner: 'me', repo: 'pushbot' });
      atom.commands.dispatch(atom.views.getView(atom.workspace), commandName('open-reviews-tab'));
      assert.deepEqual(workspaceOpen.mostRecentCall.args, [
        ReviewsItem.buildURI({ host: 'github.enterprise.horse', owner: 'me', repo: 'pushbot', number: 100, workdir }),
        { searchAllPanes: true }
      ]);
    });
  });
});
