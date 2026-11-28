import { fireEvent } from '@solidjs/testing-library';
import { TextEditorElement } from 'atom';
import fs from 'fs-extra';
import path from 'path';
import temp from 'temp';

import StatusBarTileController from '../../lib/controllers/status-bar-tile-controller';
import Repository from '../../lib/models/repository';
import { commandName } from '../../lib/package-config';

import {
  assert,
  buildRepository,
  buildRepositoryWithPipeline,
  cloneRepository,
  setUpLocalAndRemoteRepositories,
  useSpecTimeout,
  waitForCondition
} from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: the original called the controller's `push`/`pull`/`fetch`
// instance methods directly; here they're reached through the push-pull tile
// or the commands. The branch menu is read from the real click tooltip.

describe('StatusBarTileController', () => {
  useSpecTimeout(15000);

  let confirm: jasmine.Spy;
  let pipeline = () => ({ confirm: confirm as never, notifications: atom.notifications, workspace: atom.workspace });

  beforeEach(() => {
    jasmine.useRealClock();
    confirm = spyOn(atom, 'confirm');
  });

  async function mountAndLoad(
    repository: Repository,
    overrides: { toggleGitTab?: () => unknown; toggleGithubTab?: () => unknown } = {}
  ) {
    let result = renderWithPulsar(() => (
      <StatusBarTileController repository={repository} toggleGitTab={() => {}} toggleGithubTab={() => {}} {...overrides} />
    ));
    let find = <T extends HTMLElement = HTMLElement>(selector: string) => result.container.querySelector<T>(selector);
    await waitForCondition(() => !!find('.github-ChangedFilesCount'), 'the tiles');
    let pushPull = () => find('.github-PushPull')!;
    let pushPullText = () => pushPull().textContent!.trim();
    return { ...result, find, pushPull, pushPullText };
  }

  /** Shows the branch tile's click tooltip and returns its element. */
  function branchMenu(find: (selector: string) => HTMLElement | null) {
    let tips = atom.tooltips.findTooltips(find('.github-branch')!);
    assert.lengthOf(tips, 1);
    let tip = tips[0] as unknown as { show(): void; getTooltipElement(): HTMLElement };
    tip.show();
    return tip.getTooltipElement();
  }

  function selectOption(tip: HTMLElement, value: string) {
    let selects = Array.from(tip.getElementsByTagName('select'));
    assert.lengthOf(selects, 1);
    selects[0].value = value;
    selects[0].dispatchEvent(new Event('change', { bubbles: true, cancelable: true }));
  }

  let branchIs = async (repository: Repository, name: string) => {
    let branch = await repository.getCurrentBranch();
    return branch.getName() === name && !branch.isDetached();
  };

  describe('branches', () => {
    it('indicates the current branch', async () => {
      let repository = await buildRepository(await cloneRepository('three-files'));
      let { find } = await mountAndLoad(repository);
      await waitForCondition(() => !!find('.github-branch'), 'the branch tile');
      assert.strictEqual(find('.github-branch .branch-label')!.textContent, 'master');
      assert.isNull(find('.github-branch-detached'));
    });

    it('styles a detached HEAD differently', async () => {
      let repository = await buildRepository(await cloneRepository('multiple-commits'));
      await repository.checkout('HEAD~2');
      let { find } = await mountAndLoad(repository);
      await waitForCondition(() => !!find('.github-branch'), 'the branch tile');
      assert.strictEqual(find('.github-branch .branch-label')!.textContent, 'master~2');
      assert.isTrue(find('.github-branch')!.classList.contains('github-branch-detached'));
    });

    describe('the branch menu', () => {
      describe('checking out an existing branch', () => {
        it('can check out existing branches with no conflicts', async () => {
          let repository = await buildRepository(await cloneRepository('three-files'));
          await repository.git.exec(['branch', 'branch']);
          let { find } = await mountAndLoad(repository);

          let tip = branchMenu(find);
          let selectList = tip.querySelector('select')!;
          assert.deepEqual(Array.from(tip.getElementsByTagName('option'), (e) => e.innerHTML), ['branch', 'master']);
          assert.strictEqual(selectList.value, 'master');

          selectOption(tip, 'branch');
          assert.isTrue(selectList.disabled);
          await waitForCondition(() => branchIs(repository, 'branch'), 'checked out branch');
          await waitForCondition(() => selectList.value === 'branch' && !selectList.disabled, 'the menu on branch');

          selectOption(tip, 'master');
          assert.isTrue(selectList.disabled);
          await waitForCondition(() => branchIs(repository, 'master'), 'checked out master');
          await waitForCondition(() => selectList.value === 'master' && !selectList.disabled, 'the menu on master');
        });

        it('displays an error message if checkout fails', async () => {
          let { localRepoPath } = await setUpLocalAndRemoteRepositories('three-files');
          let repository = await buildRepositoryWithPipeline(localRepoPath, pipeline());
          await repository.git.exec(['branch', 'branch']);
          // Create a conflict.
          await fs.writeFile(path.join(localRepoPath, 'a.txt'), 'a change');
          await repository.git.exec(['commit', '-a', '-m', 'change on master']);
          await repository.checkout('branch');
          await fs.writeFile(path.join(localRepoPath, 'a.txt'), 'a change that conflicts');

          let { find } = await mountAndLoad(repository);
          let tip = branchMenu(find);
          let selectList = tip.querySelector('select')!;
          assert.strictEqual(selectList.value, 'branch');

          let addError = spyOn(atom.notifications, 'addError');
          selectOption(tip, 'master');
          assert.isTrue(selectList.disabled);

          await waitForCondition(() => addError.wasCalled, 'the error');
          await waitForCondition(() => selectList.value === 'branch' && !selectList.disabled, 'the menu back on branch');
          assert.strictEqual(addError.mostRecentCall.args[0], 'Checkout aborted');
          assert.match(addError.mostRecentCall.args[1].description, /Local changes to the following would be overwritten/);
        });
      });

      describe('checking out newly created branches', () => {
        it('can check out newly created branches', async () => {
          let repository = await buildRepositoryWithPipeline(await cloneRepository('three-files'), pipeline());
          let { find } = await mountAndLoad(repository);

          let tip = branchMenu(find);
          let selectList = tip.querySelector('select')!;
          let editor = tip.querySelector<TextEditorElement>('atom-text-editor')!;
          assert.deepEqual(Array.from(tip.querySelectorAll('option'), (o) => o.value), ['master']);

          tip.querySelector('button')!.click();
          assert.isTrue(selectList.classList.contains('hidden'));
          assert.isFalse(tip.querySelector('.github-BranchMenuView-editor')!.classList.contains('hidden'));

          editor.getModel().setText('new-branch');
          tip.querySelector('button')!.click();
          assert.isTrue(editor.hasAttribute('readonly'));

          await waitForCondition(() => branchIs(repository, 'new-branch'), 'the new branch');
          repository.refresh();
          await waitForCondition(() => selectList.value === 'new-branch', 'the menu on the new branch');
          await waitForCondition(() => tip.querySelector('.github-BranchMenuView-editor')!.classList.contains('hidden'), 'the editor hidden');
          assert.isFalse(selectList.classList.contains('hidden'));
        });

        it('displays an error message if branch already exists', async () => {
          let repository = await buildRepositoryWithPipeline(await cloneRepository('three-files'), pipeline());
          await repository.git.exec(['checkout', '-b', 'branch']);
          let { find } = await mountAndLoad(repository);

          let tip = branchMenu(find);
          let createNewButton = tip.querySelector('button')!;
          let addError = spyOn(atom.notifications, 'addError');
          assert.deepEqual(Array.from(tip.getElementsByTagName('option'), (o) => o.value), ['branch', 'master']);
          assert.strictEqual(tip.querySelector('select')!.value, 'branch');

          createNewButton.click();
          tip.querySelector<TextEditorElement>('atom-text-editor')!.getModel().setText('master');
          createNewButton.click();
          assert.isTrue(createNewButton.disabled);

          await waitForCondition(() => addError.wasCalled, 'the error');
          assert.strictEqual(addError.mostRecentCall.args[0], 'Cannot create branch');
          assert.match(addError.mostRecentCall.args[1].description, /already exists/);
          assert.isTrue(await branchIs(repository, 'branch'));
          assert.lengthOf(tip.querySelectorAll('.github-BranchMenuView-editor'), 1);
          assert.strictEqual(tip.querySelector<TextEditorElement>('atom-text-editor')!.getModel().getText(), 'master');
          await waitForCondition(() => !createNewButton.disabled, 'the button enabled');
        });

        it('clears the new branch name after successful creation', async () => {
          let repository = await buildRepositoryWithPipeline(await cloneRepository('three-files'), pipeline());
          let { find } = await mountAndLoad(repository);
          let tip = branchMenu(find);
          let button = tip.querySelector<HTMLButtonElement>('.github-BranchMenuView-button')!;
          let editor = () => tip.querySelector<TextEditorElement>('.github-BranchMenuView-editor atom-text-editor')!;

          button.click();
          editor().getModel().setText('new-branch-name');
          button.click();
          await waitForCondition(() => branchIs(repository, 'new-branch-name'), 'branch creation completes');
          repository.refresh();
          await waitForCondition(() => !editor().hasAttribute('readonly'), 'the editor editable');

          button.click();
          assert.strictEqual(editor().getModel().getText(), '');
        });
      });

      describe('with a detached HEAD', () => {
        it('includes the current describe output as a disabled option', async () => {
          let repository = await buildRepository(await cloneRepository('multiple-commits'));
          await repository.checkout('HEAD~2');
          let { find } = await mountAndLoad(repository);
          let tip = branchMenu(find);
          let selectList = tip.querySelector('select')!;
          assert.strictEqual(selectList.value, 'detached');
          let option = tip.querySelector<HTMLOptionElement>('option[value="detached"]')!;
          assert.strictEqual(option.textContent, 'master~2');
          assert.isTrue(option.disabled);
        });
      });
    });
  });

  describe('pushing and pulling', () => {
    describe('status bar tile state', () => {
      /** Spies on the three operations; returns whether any was called. */
      let spyOnOperations = (repository: Repository) => {
        let spies = {
          fetch: spyOn(repository, 'fetch').andCallThrough(),
          push: spyOn(repository, 'push').andCallThrough(),
          pull: spyOn(repository, 'pull').andCallThrough()
        };
        return spies;
      };

      let tileStateCases = (
        setUp: (repository: Repository) => Promise<unknown>,
        expected: { text: string; operation?: 'fetch' | 'push' | 'pull'; busy?: 'Fetch' | 'Push' | 'Pull'; busyText?: string }
      ) => {
        let repository: Repository;
        let tile: Awaited<ReturnType<typeof mountAndLoad>>;
        let spies: ReturnType<typeof spyOnOperations>;

        beforeEach(async () => {
          let { localRepoPath } = await setUpLocalAndRemoteRepositories();
          repository = await buildRepository(localRepoPath);
          await setUp(repository);
          tile = await mountAndLoad(repository);
          await waitForCondition(() => !!tile.find('.github-PushPull'), 'the push-pull tile');
          spies = spyOnOperations(repository);
        });

        it(`shows "${expected.text}"`, async () => {
          await waitForCondition(() => tile.pushPullText() === expected.text, `"${expected.text}"`);
        });

        if (expected.operation) {
          let operation = expected.operation;
          it(`${operation}es when clicked`.replace('pushes', 'pushes').replace('pulles', 'pulls'), async () => {
            await waitForCondition(() => tile.pushPullText() === expected.text, `"${expected.text}"`);
            fireEvent.click(tile.pushPull());
            assert.isTrue(spies[operation].wasCalled);
            for (let other of ['fetch', 'push', 'pull'] as const) {
              if (other !== operation) assert.isFalse(spies[other].wasCalled, `${other} called`);
            }
          });

          it('does nothing when clicked mid-operation', async () => {
            repository.getOperationStates()[`set${expected.busy!}InProgress`](true);
            await waitForCondition(() => tile.pushPullText() === expected.busyText, `"${expected.busyText}"`);
            fireEvent.click(tile.pushPull());
            assert.isFalse(spies.fetch.wasCalled || spies.push.wasCalled || spies.pull.wasCalled);
          });
        } else {
          it('does nothing when clicked', async () => {
            await waitForCondition(() => tile.pushPullText() === expected.text, `"${expected.text}"`);
            fireEvent.click(tile.pushPull());
            assert.strictEqual(tile.pushPullText(), expected.text);
            assert.isFalse(spies.fetch.wasCalled || spies.push.wasCalled || spies.pull.wasCalled);
          });
        }
      };

      describe('when there is no remote tracking branch', () => {
        tileStateCases((r) => r.git.exec(['checkout', '-b', 'new-branch']), {
          text: 'Publish', operation: 'push', busy: 'Push', busyText: 'Pushing'
        });
      });

      describe('when there is a remote with nothing to pull or push', () => {
        tileStateCases(async () => {}, { text: 'Fetch', operation: 'fetch', busy: 'Fetch', busyText: 'Fetching' });
      });

      describe('when there is a remote and we are ahead', () => {
        tileStateCases((r) => r.git.commit('new local commit', { allowEmpty: true }), {
          text: 'Push 1', operation: 'push', busy: 'Push', busyText: 'Pushing'
        });
      });

      describe('when there is a remote and we are behind', () => {
        tileStateCases((r) => r.git.exec(['reset', '--hard', 'HEAD~2']), {
          text: 'Pull 2', operation: 'pull', busy: 'Pull', busyText: 'Pulling'
        });
      });

      describe('when there is a remote and we are ahead and behind', () => {
        tileStateCases(
          async (r) => {
            await r.git.exec(['reset', '--hard', 'HEAD~2']);
            await r.git.commit('new local commit', { allowEmpty: true });
          },
          { text: '1 Pull 2', operation: 'pull', busy: 'Pull', busyText: 'Pulling' }
        );
      });

      describe('when there is a remote and we are detached HEAD', () => {
        tileStateCases((r) => r.checkout('HEAD~2'), { text: 'Not on branch' });
      });

      describe('when there is no remote named "origin"', () => {
        tileStateCases((r) => r.git.exec(['remote', 'remove', 'origin']), { text: 'No remote' });
      });
    });

    it('displays an error message if push fails', async () => {
      let { localRepoPath } = await setUpLocalAndRemoteRepositories();
      let repository = await buildRepositoryWithPipeline(localRepoPath, pipeline());
      await repository.git.exec(['reset', '--hard', 'HEAD~2']);
      await repository.git.commit('another commit', { allowEmpty: true });
      await mountAndLoad(repository);
      let addError = spyOn(atom.notifications, 'addError');

      atom.commands.dispatch(atom.views.getView(atom.workspace), commandName('push'));

      await waitForCondition(() => addError.wasCalled, 'the error');
      assert.strictEqual(addError.mostRecentCall.args[0], 'Push rejected');
      assert.match(addError.mostRecentCall.args[1].description, /Try pulling before pushing/);
    });

    describe('fetch and pull commands', () => {
      let dispatch = (name: string) => atom.commands.dispatch(atom.views.getView(atom.workspace), commandName(name));

      it('fetches when the fetch command is triggered', async () => {
        let { localRepoPath } = await setUpLocalAndRemoteRepositories('multiple-commits', { remoteAhead: true });
        let repository = await buildRepository(localRepoPath);
        await mountAndLoad(repository);
        let fetch = spyOn(repository, 'fetch').andCallThrough();
        dispatch('fetch');
        assert.isTrue(fetch.wasCalled);
      });

      it('pulls when the pull command is triggered', async () => {
        let { localRepoPath } = await setUpLocalAndRemoteRepositories('multiple-commits', { remoteAhead: true });
        let repository = await buildRepository(localRepoPath);
        await mountAndLoad(repository);
        let pull = spyOn(repository, 'pull').andCallThrough();
        dispatch('pull');
        assert.isTrue(pull.wasCalled);
      });

      it('pushes when the push command is triggered', async () => {
        let { localRepoPath } = await setUpLocalAndRemoteRepositories();
        let repository = await buildRepository(localRepoPath);
        await mountAndLoad(repository);
        let push = spyOn(repository, 'push').andCallThrough();
        dispatch('push');
        assert.strictEqual(push.mostRecentCall.args[0], 'master');
        assert.deepEqual([push.mostRecentCall.args[1].force, push.mostRecentCall.args[1].setUpstream], [false, false]);
      });

      it('force pushes when the force-push command is triggered', async () => {
        let { localRepoPath } = await setUpLocalAndRemoteRepositories();
        let repository = await buildRepositoryWithPipeline(localRepoPath, pipeline());
        confirm.andReturn(0);
        await mountAndLoad(repository);
        let gitPush = spyOn(repository.git, 'push').andCallThrough();

        dispatch('force-push');

        assert.strictEqual(confirm.callCount, 1);
        await waitForCondition(() => gitPush.wasCalled, 'the push');
        assert.deepEqual(gitPush.mostRecentCall.args.slice(0, 2), ['origin', 'master']);
        assert.deepEqual([gitPush.mostRecentCall.args[2].force, gitPush.mostRecentCall.args[2].setUpstream], [true, false]);
        await waitForCondition(() => !repository.getOperationStates().isPushInProgress(), 'the push to finish');
      });

      it('displays a warning notification when pull results in merge conflicts', async () => {
        let { localRepoPath } = await setUpLocalAndRemoteRepositories('multiple-commits', { remoteAhead: true });
        await fs.writeFile(path.join(localRepoPath, 'file.txt'), 'apple');
        let repository = await buildRepositoryWithPipeline(localRepoPath, pipeline());
        await repository.git.exec(['commit', '-am', 'Add conflicting change']);
        await mountAndLoad(repository);
        let addWarning = spyOn(atom.notifications, 'addWarning');

        dispatch('pull');

        await waitForCondition(() => addWarning.wasCalled, 'the warning');
        assert.strictEqual(addWarning.mostRecentCall.args[0], 'Merge conflicts');
        assert.match(
          addWarning.mostRecentCall.args[1].description,
          /Your local changes conflicted with changes made on the remote branch./
        );
        repository.refresh();
        assert.isTrue(await repository.isMerging());
      });
    });
  });

  describe("when the local branch is named differently from the remote branch it's tracking", () => {
    let repository: Repository;
    let tile: Awaited<ReturnType<typeof mountAndLoad>>;

    beforeEach(async () => {
      let { localRepoPath } = await setUpLocalAndRemoteRepositories();
      repository = await buildRepository(localRepoPath);
      tile = await mountAndLoad(repository);
      await repository.git.exec(['checkout', '-b', 'another-name', '--track', 'origin/master']);
      repository.refresh();
      await waitForCondition(() => tile.find('.github-branch .branch-label')?.textContent === 'another-name', 'the new branch');
    });

    let dispatch = (name: string) => atom.commands.dispatch(atom.views.getView(atom.workspace), commandName(name));

    it('fetches with no git error', async () => {
      let fetch = spyOn(repository, 'fetch').andCallThrough();
      dispatch('fetch');
      assert.deepEqual(fetch.mostRecentCall.args, ['refs/heads/master', { remoteName: 'origin' }]);
    });

    it('pulls from the correct branch', async () => {
      let prePullSHA = await repository.git.exec(['rev-parse', 'HEAD']);
      await repository.git.exec(['reset', '--hard', 'HEAD~2']);
      let pull = spyOn(repository, 'pull').andCallThrough();
      dispatch('pull');
      assert.deepEqual(pull.mostRecentCall.args, ['another-name', { refSpec: 'master:another-name' }]);
      await waitForCondition(async () => (await repository.git.exec(['rev-parse', 'HEAD'])) === prePullSHA, 'the pull');
    });

    it('pushes to the correct branch', async () => {
      await repository.git.commit('new local commit', { allowEmpty: true });
      let localSHA = await repository.git.exec(['rev-parse', 'another-name']);
      let push = spyOn(repository, 'push').andCallThrough();
      dispatch('push');
      assert.strictEqual(push.mostRecentCall.args[0], 'another-name');
      assert.strictEqual(push.mostRecentCall.args[1].refSpec, 'another-name:master');
      await waitForCondition(async () => (await repository.git.exec(['rev-parse', 'origin/master'])) === localSHA, 'the push');
    });
  });

  describe('github tile', () => {
    it('toggles the github panel when clicked', async () => {
      let repository = await buildRepository(await cloneRepository('three-files'));
      let toggleGithubTab = jasmine.createSpy('toggleGithubTab');
      let { find } = await mountAndLoad(repository, { toggleGithubTab });
      fireEvent.click(find('.github-StatusBarTile')!);
      assert.strictEqual(toggleGithubTab.callCount, 1);
    });
  });

  describe('changed files', () => {
    it('toggles the git panel when clicked', async () => {
      let repository = await buildRepository(await cloneRepository('three-files'));
      let toggleGitTab = jasmine.createSpy('toggleGitTab');
      let { find } = await mountAndLoad(repository, { toggleGitTab });
      fireEvent.click(find('.github-ChangedFilesCount')!);
      assert.strictEqual(toggleGitTab.callCount, 1);
    });
  });

  describe('while the repository is not present', () => {
    it('does not display the branch or push-pull tiles', async () => {
      let repository = new Repository(temp.mkdirSync('not-a-repo-'));
      await repository.getLoadPromise();
      assert.isFalse(repository.isPresent());
      let { find } = await mountAndLoad(repository);
      assert.isNull(find('.github-branch'));
      assert.isNull(find('.github-BranchMenuView'));
      assert.isNull(find('.github-PushPull'));
      assert.isNotNull(find('.github-ChangedFilesCount'));
      repository.destroy();
    });
  });
});
