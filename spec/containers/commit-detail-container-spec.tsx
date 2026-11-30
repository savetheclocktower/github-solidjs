import { TextEditor } from 'atom';
import { fireEvent } from '@solidjs/testing-library';
import { ComponentProps } from 'solid-js';

import CommitDetailContainer from '../../lib/containers/commit-detail-container';
import Repository from '../../lib/models/repository';

import { assert, buildRepository, cloneRepository, sizeDiffViews, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof CommitDetailContainer>;

// Port changes: "forces update when filepatch changes render status" spied on
// React's `forceUpdate`; here, collapsing a file patch must change what the
// rendered view shows.

const VALID_SHA = '18920c900bfa6e4844853e7e246607a31c3e2e8c';

describe('CommitDetailContainer', () => {
  let repository: Repository;
  let workdirPath: string;

  sizeDiffViews();

  beforeEach(async () => {
    jasmine.useRealClock();
    workdirPath = await cloneRepository('multiple-commits');
    repository = await buildRepository(workdirPath);
  });

  function build(overrides: Partial<Props> = {}) {
    let editor: TextEditor | undefined;
    let props = {
      repository,
      sha: VALID_SHA,
      workingDirectory: workdirPath,
      itemType: 'CommitDetailItem',
      workdirContextPool: null as never,
      destroy: () => {},
      surfaceCommit: () => {},
      ...overrides,
      refEditor: (e: TextEditor) => (editor = e)
    } as Props;
    let result = renderWithPulsar(() => <CommitDetailContainer {...props} />);
    Object.assign(result.container.style, { height: '800px', width: '800px', display: 'flex' });
    let find = (selector: string) => result.container.querySelector<HTMLElement>(selector);
    return { ...result, find, editor: () => editor };
  }

  it('renders a loading spinner while the repository is loading', async () => {
    // `buildRepository` waits for loading to finish; this one hasn't yet.
    let loading = new Repository(workdirPath);
    try {
      assert.isTrue(loading.isLoading());
      let { find } = build({ repository: loading });
      assert.isNotNull(find('.github-Loader'));
    } finally {
      await loading.getLoadPromise();
      loading.destroy();
    }
  });

  it('renders a loading spinner while the commit is being loaded', async () => {
    await repository.getLoadPromise();
    let commitPromise = repository.getCommit(VALID_SHA);
    let resolveCommit!: (value: unknown) => void;
    spyOn(repository, 'getCommit').andReturn(new Promise((resolve) => (resolveCommit = resolve)) as never);

    let { find } = build();
    assert.isNotNull(find('.github-Loader'));

    resolveCommit(commitPromise);
    await waitForCondition(() => !find('.github-Loader'), 'the loading spinner to go away');
  });

  it('renders the commit once it is loaded', async () => {
    await repository.getLoadPromise();
    let commit = await repository.getCommit(VALID_SHA);

    let { find } = build();
    await waitForCondition(() => !!find('.github-CommitDetailView'), 'the commit detail view');
    assert.strictEqual(find('.github-CommitDetailView-title')!.textContent, commit.getMessageSubject());
    assert.include(find('.github-CommitDetailView-sha')!.textContent!, commit.getSha().slice(0, 8));
  });

  it('re-renders when a file patch changes render status', async () => {
    await repository.getLoadPromise();
    let { editor } = build();
    await waitForCondition(() => !!editor(), 'the patch editor');

    let collapseButton = () =>
      editor()!.getElement().querySelector<HTMLElement>('.github-FilePatchView-collapseButton');
    await waitForCondition(() => !!collapseButton(), 'a collapse button');

    let textBefore = editor()!.getText();
    fireEvent.click(collapseButton()!);
    await waitForCondition(() => editor()!.getText() !== textBefore, 'the diff to collapse');
  });
});
