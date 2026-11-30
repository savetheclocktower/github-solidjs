import { fireEvent } from '@solidjs/testing-library';
import { ComponentProps } from 'solid-js';

import CommitDetailController from '../../lib/controllers/commit-detail-controller';
import Commit from '../../lib/models/commit';
import Repository from '../../lib/models/repository';

import { assert, buildRepository, cloneRepository, sizeDiffViews } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof CommitDetailController>;

// Port changes: these read the rendered view instead of its props. Dropped:
// "passes unrecognized props to its CommitDetailView" (the props are typed
// now).

const VALID_SHA = '18920c900bfa6e4844853e7e246607a31c3e2e8c';

const LONG_MESSAGE = Array.from(
  { length: 30 },
  (_, i) => `Line ${i} of a commit message body that goes on and on and on, well past any reasonable length.`
).join('\n');

describe('CommitDetailController', () => {
  let repository: Repository;
  let workdirPath: string;
  let commit: Commit;

  sizeDiffViews();

  beforeEach(async () => {
    jasmine.useRealClock();
    workdirPath = await cloneRepository('multiple-commits');
    repository = await buildRepository(workdirPath);
    commit = (await repository.getCommit(VALID_SHA)) as Commit;
  });

  function setBody(body: string) {
    (commit as any).messageBody = body;
    spyOn(commit, 'getMessageBody').andReturn(body);
  }

  async function build() {
    let props = {
      repository,
      sha: VALID_SHA,
      workingDirectory: workdirPath,
      itemType: 'CommitDetailItem',
      workdirContextPool: null as never,
      destroy: () => {},
      surfaceCommit: () => {},
      commit,
      currentBranch: await repository.getCurrentBranch(),
      currentRemote: await repository.getRemoteForBranch('master'),
      isCommitPushed: false
    } as Props;
    let result = renderWithPulsar(() => <CommitDetailController {...props} />);
    let find = (selector: string) => result.container.querySelector<HTMLElement>(selector);
    let body = () => find('.github-CommitDetailView-moreText')!.textContent!;
    let button = () => find('.github-CommitDetailView-moreButton');
    return { ...result, find, body, button };
  }

  it('renders a CommitDetailView for the commit', async () => {
    let { find } = await build();
    assert.isNotNull(find('.github-CommitDetailView'));
    assert.include(find('.github-CommitDetailView-title')!.textContent!, commit.getMessageSubject());
    assert.include(find('.github-CommitDetailView-sha')!.textContent!, VALID_SHA);
  });

  describe('commit body collapsing', () => {
    it('is uncollapsible if the commit message is short', async () => {
      setBody('short');
      let { body, button } = await build();
      assert.isNull(button());
      assert.strictEqual(body(), 'short');
    });

    it('is collapsible and begins collapsed if the commit message is long', async () => {
      setBody(LONG_MESSAGE);
      assert.isTrue(commit.isBodyLong());
      let { body, button } = await build();
      assert.strictEqual(button()!.textContent, 'Show More');
      assert.strictEqual(body(), commit.abbreviatedBody());
      assert.notStrictEqual(body(), LONG_MESSAGE);
    });

    it('toggles collapsed state', async () => {
      setBody(LONG_MESSAGE);
      let { body, button } = await build();

      fireEvent.click(button()!);
      assert.strictEqual(button()!.textContent, 'Show Less');
      assert.strictEqual(body(), LONG_MESSAGE);

      fireEvent.click(button()!);
      assert.strictEqual(button()!.textContent, 'Show More');
      assert.strictEqual(body(), commit.abbreviatedBody());
    });
  });
});
