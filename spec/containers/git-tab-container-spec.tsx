import { Disposable } from 'atom';
import fs from 'fs-extra';
import path from 'path';
import { ComponentProps } from 'solid-js';

import GitTabContainer from '../../lib/containers/git-tab-container';
import ResolutionProgress from '../../lib/models/conflicts/resolution-progress';
import Repository from '../../lib/models/repository';

import { assert, buildRepository, cloneRepository, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof GitTabContainer>;

// Port changes: the original read `GitTabController`'s props; these read the
// rendered Git tab. Dropped: "passes other props through" (the props are typed
// now). The GitTabController spec renders the whole tab, this container
// included, for its loading and integration cases; the controller's handling
// of `repositoryDrift` is covered there too.

describe('GitTabContainer', () => {
  beforeEach(() => {
    jasmine.useRealClock();
  });

  function build(repository: Repository) {
    let props = {
      repository,
      repositoryState: undefined as never,
      loginModel: undefined as never,
      contextLocked: false,
      resolutionProgress: new ResolutionProgress(),
      changeWorkingDirectory: async () => {},
      setContextLock: async () => {},
      openInitializeDialog: async () => {},
      ensureGitTab: async () => false,
      openFiles: async () => [],
      discardWorkDirChangesForPaths: async () => {},
      undoLastDiscard: async () => {},
      refreshResolutionProgress: async () => {},
      currentWorkDir: repository.getWorkingDirectoryPath() ?? '',
      getCurrentWorkDirs: () => [],
      onDidChangeWorkDirs: () => new Disposable()
    } as Props;
    let result = renderWithPulsar(() => <GitTabContainer {...props} />);
    let find = (selector: string) => result.container.querySelector<HTMLElement>(selector);
    let isLoading = () => find('.github-Git')!.classList.contains('is-loading');
    let commitMessages = () =>
      Array.from(result.container.querySelectorAll('.github-RecentCommit-message')).map((e) =>
        e.textContent!.trim()
      );
    return { ...result, find, isLoading, commitMessages };
  }

  describe('while the repository is loading', () => {
    it('renders a loading Git tab with default data', async () => {
      let loading = new Repository(await cloneRepository());
      try {
        assert.isTrue(loading.isLoading());
        let { isLoading, commitMessages } = build(loading);
        assert.isTrue(isLoading());
        assert.deepEqual(commitMessages(), []);
      } finally {
        await loading.getLoadPromise();
        loading.destroy();
      }
    });
  });

  describe('when the repository data arrives', () => {
    let repository: Repository;

    beforeEach(async () => {
      repository = await buildRepository(await cloneRepository('multiple-commits'));
    });

    it('renders it', async () => {
      let { isLoading, commitMessages } = build(repository);
      await waitForCondition(() => !isLoading(), 'the data to load');

      let recent = await repository.getRecentCommits({ max: 10 });
      assert.isTrue(recent.length > 0);
      assert.deepEqual(
        commitMessages(),
        recent.map((c) => c.getMessageSubject())
      );
    });

    it('refetches when the repository updates', async () => {
      let { isLoading, commitMessages } = build(repository);
      await waitForCondition(() => !isLoading(), 'the data to load');

      let workdir = repository.getWorkingDirectoryPath()!;
      await fs.writeFile(path.join(workdir, 'new-file.txt'), 'new\n');
      await repository.stageFiles(['new-file.txt']);
      await repository.commit('A brand new commit');

      await waitForCondition(
        () => commitMessages()[0] === 'A brand new commit',
        'the new commit to show'
      );
    });
  });
});
