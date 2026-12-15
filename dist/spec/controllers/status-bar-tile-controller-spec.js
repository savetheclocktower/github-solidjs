'use strict';

var index$1 = require('../../index5.js');
var index = require('../../index.js');
var path = require('path');
var lib_helpers = require('../../helpers.js');
var lib_controllers_statusBarTileController = require('../../lib/controllers/status-bar-tile-controller.js');
var lib_models_repository = require('../../lib/models/repository.js');
var lib_packageConfig = require('../../lib/package-config.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('atom');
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
require('../../index4.js');
require('../../lib/atom/commands.js');
require('../../lib/atom-environment.js');
require('../../lib/atom/tooltip.js');
require('../../lib/hooks/use-model-value.js');
require('../../lib/views/branch-menu-view.js');
require('../../index2.js');
require('../../lib/atom/atom-text-editor.js');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@electron/remote');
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
require('../../lib/views/branch-view.js');
require('../../lib/views/changed-files-count-view.js');
require('../../lib/views/github-tile-view.js');
require('../../lib/views/push-pull-view.js');
require('../../lib/action-pipeline.js');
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
require('../../lib/solid-setup.js');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/models/file-system-change-observer.js');
require('../utils.js');
require('../../index3.js');

// Port changes: the original called the controller's `push`/`pull`/`fetch`
// instance methods directly; here they're reached through the push-pull tile
// or the commands. The branch menu is read from the real click tooltip.
describe('StatusBarTileController', () => {
  spec_helpers.useSpecTimeout(15000);
  let confirm;
  let pipeline = () => ({
    confirm: confirm,
    notifications: atom.notifications,
    workspace: atom.workspace
  });
  beforeEach(() => {
    jasmine.useRealClock();
    confirm = spyOn(atom, 'confirm');
  });
  async function mountAndLoad(repository, overrides = {}) {
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_controllers_statusBarTileController, solid.mergeProps({
      repository: repository,
      toggleGitTab: () => {},
      toggleGithubTab: () => {}
    }, overrides)));
    let find = selector => result.container.querySelector(selector);
    await spec_helpers.waitForCondition(() => !!find('.github-ChangedFilesCount'), 'the tiles');
    let pushPull = () => find('.github-PushPull');
    let pushPullText = () => pushPull().textContent.trim();
    return {
      ...result,
      find,
      pushPull,
      pushPullText
    };
  }
  /** Shows the branch tile's click tooltip and returns its element. */
  function branchMenu(find) {
    let tips = atom.tooltips.findTooltips(find('.github-branch'));
    spec_helpers.assert.lengthOf(tips, 1);
    let tip = tips[0];
    tip.show();
    return tip.getTooltipElement();
  }
  function selectOption(tip, value) {
    let selects = Array.from(tip.getElementsByTagName('select'));
    spec_helpers.assert.lengthOf(selects, 1);
    selects[0].value = value;
    selects[0].dispatchEvent(new Event('change', {
      bubbles: true,
      cancelable: true
    }));
  }
  let branchIs = async (repository, name) => {
    let branch = await repository.getCurrentBranch();
    return branch.getName() === name && !branch.isDetached();
  };
  describe('branches', () => {
    it('indicates the current branch', async () => {
      let repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository('three-files'));
      let {
        find
      } = await mountAndLoad(repository);
      await spec_helpers.waitForCondition(() => !!find('.github-branch'), 'the branch tile');
      spec_helpers.assert.strictEqual(find('.github-branch .branch-label').textContent, 'master');
      spec_helpers.assert.isNull(find('.github-branch-detached'));
    });
    it('styles a detached HEAD differently', async () => {
      let repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository('multiple-commits'));
      await repository.checkout('HEAD~2');
      let {
        find
      } = await mountAndLoad(repository);
      await spec_helpers.waitForCondition(() => !!find('.github-branch'), 'the branch tile');
      spec_helpers.assert.strictEqual(find('.github-branch .branch-label').textContent, 'master~2');
      spec_helpers.assert.isTrue(find('.github-branch').classList.contains('github-branch-detached'));
    });
    describe('the branch menu', () => {
      describe('checking out an existing branch', () => {
        it('can check out existing branches with no conflicts', async () => {
          let repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository('three-files'));
          await repository.git.exec(['branch', 'branch']);
          let {
            find
          } = await mountAndLoad(repository);
          let tip = branchMenu(find);
          let selectList = tip.querySelector('select');
          spec_helpers.assert.deepEqual(Array.from(tip.getElementsByTagName('option'), e => e.innerHTML), ['branch', 'master']);
          spec_helpers.assert.strictEqual(selectList.value, 'master');
          selectOption(tip, 'branch');
          spec_helpers.assert.isTrue(selectList.disabled);
          await spec_helpers.waitForCondition(() => branchIs(repository, 'branch'), 'checked out branch');
          await spec_helpers.waitForCondition(() => selectList.value === 'branch' && !selectList.disabled, 'the menu on branch');
          selectOption(tip, 'master');
          spec_helpers.assert.isTrue(selectList.disabled);
          await spec_helpers.waitForCondition(() => branchIs(repository, 'master'), 'checked out master');
          await spec_helpers.waitForCondition(() => selectList.value === 'master' && !selectList.disabled, 'the menu on master');
        });
        it('displays an error message if checkout fails', async () => {
          let {
            localRepoPath
          } = await spec_helpers.setUpLocalAndRemoteRepositories('three-files');
          let repository = await spec_helpers.buildRepositoryWithPipeline(localRepoPath, pipeline());
          await repository.git.exec(['branch', 'branch']);
          // Create a conflict.
          await index.fs.writeFile(path.join(localRepoPath, 'a.txt'), 'a change');
          await repository.git.exec(['commit', '-a', '-m', 'change on master']);
          await repository.checkout('branch');
          await index.fs.writeFile(path.join(localRepoPath, 'a.txt'), 'a change that conflicts');
          let {
            find
          } = await mountAndLoad(repository);
          let tip = branchMenu(find);
          let selectList = tip.querySelector('select');
          spec_helpers.assert.strictEqual(selectList.value, 'branch');
          let addError = spyOn(atom.notifications, 'addError');
          selectOption(tip, 'master');
          spec_helpers.assert.isTrue(selectList.disabled);
          await spec_helpers.waitForCondition(() => addError.wasCalled, 'the error');
          await spec_helpers.waitForCondition(() => selectList.value === 'branch' && !selectList.disabled, 'the menu back on branch');
          spec_helpers.assert.strictEqual(addError.mostRecentCall.args[0], 'Checkout aborted');
          spec_helpers.assert.match(addError.mostRecentCall.args[1].description, /Local changes to the following would be overwritten/);
        });
      });
      describe('checking out newly created branches', () => {
        it('can check out newly created branches', async () => {
          let repository = await spec_helpers.buildRepositoryWithPipeline(await spec_helpers.cloneRepository('three-files'), pipeline());
          let {
            find
          } = await mountAndLoad(repository);
          let tip = branchMenu(find);
          let selectList = tip.querySelector('select');
          let editor = tip.querySelector('atom-text-editor');
          spec_helpers.assert.deepEqual(Array.from(tip.querySelectorAll('option'), o => o.value), ['master']);
          tip.querySelector('button').click();
          spec_helpers.assert.isTrue(selectList.classList.contains('hidden'));
          spec_helpers.assert.isFalse(tip.querySelector('.github-BranchMenuView-editor').classList.contains('hidden'));
          editor.getModel().setText('new-branch');
          tip.querySelector('button').click();
          spec_helpers.assert.isTrue(editor.hasAttribute('readonly'));
          await spec_helpers.waitForCondition(() => branchIs(repository, 'new-branch'), 'the new branch');
          repository.refresh();
          await spec_helpers.waitForCondition(() => selectList.value === 'new-branch', 'the menu on the new branch');
          await spec_helpers.waitForCondition(() => tip.querySelector('.github-BranchMenuView-editor').classList.contains('hidden'), 'the editor hidden');
          spec_helpers.assert.isFalse(selectList.classList.contains('hidden'));
        });
        it('displays an error message if branch already exists', async () => {
          let repository = await spec_helpers.buildRepositoryWithPipeline(await spec_helpers.cloneRepository('three-files'), pipeline());
          await repository.git.exec(['checkout', '-b', 'branch']);
          let {
            find
          } = await mountAndLoad(repository);
          let tip = branchMenu(find);
          let createNewButton = tip.querySelector('button');
          let addError = spyOn(atom.notifications, 'addError');
          spec_helpers.assert.deepEqual(Array.from(tip.getElementsByTagName('option'), o => o.value), ['branch', 'master']);
          spec_helpers.assert.strictEqual(tip.querySelector('select').value, 'branch');
          createNewButton.click();
          tip.querySelector('atom-text-editor').getModel().setText('master');
          createNewButton.click();
          spec_helpers.assert.isTrue(createNewButton.disabled);
          await spec_helpers.waitForCondition(() => addError.wasCalled, 'the error');
          spec_helpers.assert.strictEqual(addError.mostRecentCall.args[0], 'Cannot create branch');
          spec_helpers.assert.match(addError.mostRecentCall.args[1].description, /already exists/);
          spec_helpers.assert.isTrue(await branchIs(repository, 'branch'));
          spec_helpers.assert.lengthOf(tip.querySelectorAll('.github-BranchMenuView-editor'), 1);
          spec_helpers.assert.strictEqual(tip.querySelector('atom-text-editor').getModel().getText(), 'master');
          await spec_helpers.waitForCondition(() => !createNewButton.disabled, 'the button enabled');
        });
        it('clears the new branch name after successful creation', async () => {
          let repository = await spec_helpers.buildRepositoryWithPipeline(await spec_helpers.cloneRepository('three-files'), pipeline());
          let {
            find
          } = await mountAndLoad(repository);
          let tip = branchMenu(find);
          let button = tip.querySelector('.github-BranchMenuView-button');
          let editor = () => tip.querySelector('.github-BranchMenuView-editor atom-text-editor');
          button.click();
          editor().getModel().setText('new-branch-name');
          button.click();
          await spec_helpers.waitForCondition(() => branchIs(repository, 'new-branch-name'), 'branch creation completes');
          repository.refresh();
          await spec_helpers.waitForCondition(() => !editor().hasAttribute('readonly'), 'the editor editable');
          button.click();
          spec_helpers.assert.strictEqual(editor().getModel().getText(), '');
        });
      });
      describe('with a detached HEAD', () => {
        it('includes the current describe output as a disabled option', async () => {
          let repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository('multiple-commits'));
          await repository.checkout('HEAD~2');
          let {
            find
          } = await mountAndLoad(repository);
          let tip = branchMenu(find);
          let selectList = tip.querySelector('select');
          spec_helpers.assert.strictEqual(selectList.value, 'detached');
          let option = tip.querySelector('option[value="detached"]');
          spec_helpers.assert.strictEqual(option.textContent, 'master~2');
          spec_helpers.assert.isTrue(option.disabled);
        });
      });
    });
  });
  describe('pushing and pulling', () => {
    describe('status bar tile state', () => {
      /** Spies on the three operations; returns whether any was called. */
      let spyOnOperations = repository => {
        let spies = {
          fetch: spyOn(repository, 'fetch').andCallThrough(),
          push: spyOn(repository, 'push').andCallThrough(),
          pull: spyOn(repository, 'pull').andCallThrough()
        };
        return spies;
      };
      let tileStateCases = (setUp, expected) => {
        let repository;
        let tile;
        let spies;
        beforeEach(async () => {
          let {
            localRepoPath
          } = await spec_helpers.setUpLocalAndRemoteRepositories();
          repository = await spec_helpers.buildRepository(localRepoPath);
          await setUp(repository);
          tile = await mountAndLoad(repository);
          await spec_helpers.waitForCondition(() => !!tile.find('.github-PushPull'), 'the push-pull tile');
          spies = spyOnOperations(repository);
        });
        it(`shows "${expected.text}"`, async () => {
          await spec_helpers.waitForCondition(() => tile.pushPullText() === expected.text, `"${expected.text}"`);
        });
        if (expected.operation) {
          let operation = expected.operation;
          it(`${operation}es when clicked`.replace('pushes', 'pushes').replace('pulles', 'pulls'), async () => {
            await spec_helpers.waitForCondition(() => tile.pushPullText() === expected.text, `"${expected.text}"`);
            index$1.fireEvent.click(tile.pushPull());
            spec_helpers.assert.isTrue(spies[operation].wasCalled);
            for (let other of ['fetch', 'push', 'pull']) {
              if (other !== operation) spec_helpers.assert.isFalse(spies[other].wasCalled, `${other} called`);
            }
          });
          it('does nothing when clicked mid-operation', async () => {
            repository.getOperationStates()[`set${expected.busy}InProgress`](true);
            await spec_helpers.waitForCondition(() => tile.pushPullText() === expected.busyText, `"${expected.busyText}"`);
            index$1.fireEvent.click(tile.pushPull());
            spec_helpers.assert.isFalse(spies.fetch.wasCalled || spies.push.wasCalled || spies.pull.wasCalled);
          });
        } else {
          it('does nothing when clicked', async () => {
            await spec_helpers.waitForCondition(() => tile.pushPullText() === expected.text, `"${expected.text}"`);
            index$1.fireEvent.click(tile.pushPull());
            spec_helpers.assert.strictEqual(tile.pushPullText(), expected.text);
            spec_helpers.assert.isFalse(spies.fetch.wasCalled || spies.push.wasCalled || spies.pull.wasCalled);
          });
        }
      };
      describe('when there is no remote tracking branch', () => {
        tileStateCases(r => r.git.exec(['checkout', '-b', 'new-branch']), {
          text: 'Publish',
          operation: 'push',
          busy: 'Push',
          busyText: 'Pushing'
        });
      });
      describe('when there is a remote with nothing to pull or push', () => {
        tileStateCases(async () => {}, {
          text: 'Fetch',
          operation: 'fetch',
          busy: 'Fetch',
          busyText: 'Fetching'
        });
      });
      describe('when there is a remote and we are ahead', () => {
        tileStateCases(r => r.git.commit('new local commit', {
          allowEmpty: true
        }), {
          text: 'Push 1',
          operation: 'push',
          busy: 'Push',
          busyText: 'Pushing'
        });
      });
      describe('when there is a remote and we are behind', () => {
        tileStateCases(r => r.git.exec(['reset', '--hard', 'HEAD~2']), {
          text: 'Pull 2',
          operation: 'pull',
          busy: 'Pull',
          busyText: 'Pulling'
        });
      });
      describe('when there is a remote and we are ahead and behind', () => {
        tileStateCases(async r => {
          await r.git.exec(['reset', '--hard', 'HEAD~2']);
          await r.git.commit('new local commit', {
            allowEmpty: true
          });
        }, {
          text: '1 Pull 2',
          operation: 'pull',
          busy: 'Pull',
          busyText: 'Pulling'
        });
      });
      describe('when there is a remote and we are detached HEAD', () => {
        tileStateCases(r => r.checkout('HEAD~2'), {
          text: 'Not on branch'
        });
      });
      describe('when there is no remote named "origin"', () => {
        tileStateCases(r => r.git.exec(['remote', 'remove', 'origin']), {
          text: 'No remote'
        });
      });
    });
    it('displays an error message if push fails', async () => {
      let {
        localRepoPath
      } = await spec_helpers.setUpLocalAndRemoteRepositories();
      let repository = await spec_helpers.buildRepositoryWithPipeline(localRepoPath, pipeline());
      await repository.git.exec(['reset', '--hard', 'HEAD~2']);
      await repository.git.commit('another commit', {
        allowEmpty: true
      });
      await mountAndLoad(repository);
      let addError = spyOn(atom.notifications, 'addError');
      atom.commands.dispatch(atom.views.getView(atom.workspace), lib_packageConfig.commandName('push'));
      await spec_helpers.waitForCondition(() => addError.wasCalled, 'the error');
      spec_helpers.assert.strictEqual(addError.mostRecentCall.args[0], 'Push rejected');
      spec_helpers.assert.match(addError.mostRecentCall.args[1].description, /Try pulling before pushing/);
    });
    describe('fetch and pull commands', () => {
      let dispatch = name => atom.commands.dispatch(atom.views.getView(atom.workspace), lib_packageConfig.commandName(name));
      it('fetches when the fetch command is triggered', async () => {
        let {
          localRepoPath
        } = await spec_helpers.setUpLocalAndRemoteRepositories('multiple-commits', {
          remoteAhead: true
        });
        let repository = await spec_helpers.buildRepository(localRepoPath);
        await mountAndLoad(repository);
        let fetch = spyOn(repository, 'fetch').andCallThrough();
        dispatch('fetch');
        spec_helpers.assert.isTrue(fetch.wasCalled);
      });
      it('pulls when the pull command is triggered', async () => {
        let {
          localRepoPath
        } = await spec_helpers.setUpLocalAndRemoteRepositories('multiple-commits', {
          remoteAhead: true
        });
        let repository = await spec_helpers.buildRepository(localRepoPath);
        await mountAndLoad(repository);
        let pull = spyOn(repository, 'pull').andCallThrough();
        dispatch('pull');
        spec_helpers.assert.isTrue(pull.wasCalled);
      });
      it('pushes when the push command is triggered', async () => {
        let {
          localRepoPath
        } = await spec_helpers.setUpLocalAndRemoteRepositories();
        let repository = await spec_helpers.buildRepository(localRepoPath);
        await mountAndLoad(repository);
        let push = spyOn(repository, 'push').andCallThrough();
        dispatch('push');
        spec_helpers.assert.strictEqual(push.mostRecentCall.args[0], 'master');
        spec_helpers.assert.deepEqual([push.mostRecentCall.args[1].force, push.mostRecentCall.args[1].setUpstream], [false, false]);
      });
      it('force pushes when the force-push command is triggered', async () => {
        let {
          localRepoPath
        } = await spec_helpers.setUpLocalAndRemoteRepositories();
        let repository = await spec_helpers.buildRepositoryWithPipeline(localRepoPath, pipeline());
        confirm.andReturn(0);
        await mountAndLoad(repository);
        let gitPush = spyOn(repository.git, 'push').andCallThrough();
        dispatch('force-push');
        spec_helpers.assert.strictEqual(confirm.callCount, 1);
        await spec_helpers.waitForCondition(() => gitPush.wasCalled, 'the push');
        spec_helpers.assert.deepEqual(gitPush.mostRecentCall.args.slice(0, 2), ['origin', 'master']);
        spec_helpers.assert.deepEqual([gitPush.mostRecentCall.args[2].force, gitPush.mostRecentCall.args[2].setUpstream], [true, false]);
        await spec_helpers.waitForCondition(() => !repository.getOperationStates().isPushInProgress(), 'the push to finish');
      });
      it('displays a warning notification when pull results in merge conflicts', async () => {
        let {
          localRepoPath
        } = await spec_helpers.setUpLocalAndRemoteRepositories('multiple-commits', {
          remoteAhead: true
        });
        await index.fs.writeFile(path.join(localRepoPath, 'file.txt'), 'apple');
        let repository = await spec_helpers.buildRepositoryWithPipeline(localRepoPath, pipeline());
        await repository.git.exec(['commit', '-am', 'Add conflicting change']);
        await mountAndLoad(repository);
        let addWarning = spyOn(atom.notifications, 'addWarning');
        dispatch('pull');
        await spec_helpers.waitForCondition(() => addWarning.wasCalled, 'the warning');
        spec_helpers.assert.strictEqual(addWarning.mostRecentCall.args[0], 'Merge conflicts');
        spec_helpers.assert.match(addWarning.mostRecentCall.args[1].description, /Your local changes conflicted with changes made on the remote branch./);
        repository.refresh();
        spec_helpers.assert.isTrue(await repository.isMerging());
      });
    });
  });
  describe("when the local branch is named differently from the remote branch it's tracking", () => {
    let repository;
    let tile;
    beforeEach(async () => {
      let {
        localRepoPath
      } = await spec_helpers.setUpLocalAndRemoteRepositories();
      repository = await spec_helpers.buildRepository(localRepoPath);
      tile = await mountAndLoad(repository);
      await repository.git.exec(['checkout', '-b', 'another-name', '--track', 'origin/master']);
      repository.refresh();
      await spec_helpers.waitForCondition(() => tile.find('.github-branch .branch-label')?.textContent === 'another-name', 'the new branch');
    });
    let dispatch = name => atom.commands.dispatch(atom.views.getView(atom.workspace), lib_packageConfig.commandName(name));
    it('fetches with no git error', async () => {
      let fetch = spyOn(repository, 'fetch').andCallThrough();
      dispatch('fetch');
      spec_helpers.assert.deepEqual(fetch.mostRecentCall.args, ['refs/heads/master', {
        remoteName: 'origin'
      }]);
    });
    it('pulls from the correct branch', async () => {
      let prePullSHA = await repository.git.exec(['rev-parse', 'HEAD']);
      await repository.git.exec(['reset', '--hard', 'HEAD~2']);
      let pull = spyOn(repository, 'pull').andCallThrough();
      dispatch('pull');
      spec_helpers.assert.deepEqual(pull.mostRecentCall.args, ['another-name', {
        refSpec: 'master:another-name'
      }]);
      await spec_helpers.waitForCondition(async () => (await repository.git.exec(['rev-parse', 'HEAD'])) === prePullSHA, 'the pull');
    });
    it('pushes to the correct branch', async () => {
      await repository.git.commit('new local commit', {
        allowEmpty: true
      });
      let localSHA = await repository.git.exec(['rev-parse', 'another-name']);
      let push = spyOn(repository, 'push').andCallThrough();
      dispatch('push');
      spec_helpers.assert.strictEqual(push.mostRecentCall.args[0], 'another-name');
      spec_helpers.assert.strictEqual(push.mostRecentCall.args[1].refSpec, 'another-name:master');
      await spec_helpers.waitForCondition(async () => (await repository.git.exec(['rev-parse', 'origin/master'])) === localSHA, 'the push');
    });
  });
  describe('github tile', () => {
    it('toggles the github panel when clicked', async () => {
      let repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository('three-files'));
      let toggleGithubTab = jasmine.createSpy('toggleGithubTab');
      let {
        find
      } = await mountAndLoad(repository, {
        toggleGithubTab
      });
      index$1.fireEvent.click(find('.github-StatusBarTile'));
      spec_helpers.assert.strictEqual(toggleGithubTab.callCount, 1);
    });
  });
  describe('changed files', () => {
    it('toggles the git panel when clicked', async () => {
      let repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository('three-files'));
      let toggleGitTab = jasmine.createSpy('toggleGitTab');
      let {
        find
      } = await mountAndLoad(repository, {
        toggleGitTab
      });
      index$1.fireEvent.click(find('.github-ChangedFilesCount'));
      spec_helpers.assert.strictEqual(toggleGitTab.callCount, 1);
    });
  });
  describe('while the repository is not present', () => {
    it('does not display the branch or push-pull tiles', async () => {
      let repository = new lib_models_repository(lib_helpers.temp.mkdirSync('not-a-repo-'));
      await repository.getLoadPromise();
      spec_helpers.assert.isFalse(repository.isPresent());
      let {
        find
      } = await mountAndLoad(repository);
      spec_helpers.assert.isNull(find('.github-branch'));
      spec_helpers.assert.isNull(find('.github-BranchMenuView'));
      spec_helpers.assert.isNull(find('.github-PushPull'));
      spec_helpers.assert.isNotNull(find('.github-ChangedFilesCount'));
      repository.destroy();
    });
  });
});
