import { Disposable } from 'atom';
import { createSignal } from 'solid-js';

import GithubTabContainer from '../../lib/containers/github-tab-container';
import { getEndpoint } from '../../lib/models/endpoint';
import GitHubLoginModel from '../../lib/models/github-login-model';
import Refresher from '../../lib/models/refresher';
import Repository from '../../lib/models/repository';
import { InMemoryStrategy } from '../../lib/shared/keytar-strategy';

import { assert, buildRepository, cloneRepository, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: the original rendered ObserveModel's children by hand with
// chosen data and read GitHubTabController's props. These render the real
// container and read the tab it produces: which view shows, the remote
// selector's entries, and the GitHub queries sent for the chosen remote
// (`fetch` is a spy that never answers). The refresher is the container's
// own, so its triggers are counted on `Refresher.prototype.trigger`.

describe('GitHubTabContainer', () => {
  let repository: Repository;
  let loginModel: GitHubLoginModel;
  let fetch: jasmine.Spy;

  beforeEach(async () => {
    jasmine.useRealClock();
    spyOn(console, 'warn'); // InMemoryStrategy warns that it's in use.
    fetch = spyOn(window, 'fetch').andReturn(new Promise(() => {}) as never);
    loginModel = new GitHubLoginModel(InMemoryStrategy);
    // (In specs, the login model's scope check only accepts `good-token`.)
    await loginModel.setToken(getEndpoint('github.com').getLoginAccount(), 'good-token');
    repository = await buildRepository(await cloneRepository());
  });

  function build(repo: Repository = repository) {
    let [current, setCurrent] = createSignal(repo);
    let result = renderWithPulsar(() => (
      <GithubTabContainer
        repository={current()}
        loginModel={loginModel}
        currentWorkDir={repo.getWorkingDirectoryPath() ?? ''}
        contextLocked={false}
        setContextLock={async () => {}}
        changeWorkingDirectory={async () => {}}
        onDidChangeWorkDirs={() => new Disposable()}
        getCurrentWorkDirs={() => []}
        openCreateDialog={() => {}}
        openPublishDialog={() => {}}
        openCloneDialog={() => {}}
        openGitTab={() => {}}
      />
    ));
    let content = () => result.container.querySelector<HTMLElement>('.github-GitHub-content');
    let shows = (selector: string) => !!content()?.querySelector(selector);
    return { ...result, setRepository: setCurrent, content, shows };
  }

  /** Bodies of the GraphQL requests sent so far. */
  let requestBodies = () =>
    fetch.argsForCall.map(([, init]) => String((init as RequestInit | undefined)?.body ?? ''));

  describe('refresher', () => {
    let trigger: jasmine.Spy;

    function stubOperations(repo: Repository) {
      let states = repo.getOperationStates();
      return {
        fetch: spyOn(states, 'isFetchInProgress').andReturn(false),
        push: spyOn(states, 'isPushInProgress').andReturn(false),
        pull: spyOn(states, 'isPullInProgress').andReturn(false)
      };
    }

    function simulateOperation(
      repo: Repository,
      stub: jasmine.Spy,
      middle: () => void = () => {}
    ) {
      let emit = () => (repo as unknown as { emitter: { emit(name: string): void } }).emitter.emit('did-update');
      stub.andReturn(true);
      emit();
      middle();
      stub.andReturn(false);
      emit();
    }

    beforeEach(() => {
      trigger = spyOn(Refresher.prototype, 'trigger').andCallThrough();
    });

    it('triggers a refresh when the current repository completes a fetch, push, or pull', () => {
      let ops = stubOperations(repository);
      build();
      assert.strictEqual(trigger.callCount, 0);

      simulateOperation(repository, ops.fetch, () => assert.strictEqual(trigger.callCount, 0));
      assert.strictEqual(trigger.callCount, 1);

      simulateOperation(repository, ops.push, () => assert.strictEqual(trigger.callCount, 1));
      assert.strictEqual(trigger.callCount, 2);

      simulateOperation(repository, ops.pull, () => assert.strictEqual(trigger.callCount, 2));
      assert.strictEqual(trigger.callCount, 3);
    });

    it('un-observes an old repository and observes a new one', async () => {
      let ops = stubOperations(repository);
      let other = await buildRepository(await cloneRepository());
      let otherOps = stubOperations(other);
      let { setRepository } = build();
      setRepository(other);

      simulateOperation(repository, ops.fetch);
      assert.strictEqual(trigger.callCount, 0);

      simulateOperation(other, otherOps.fetch);
      assert.strictEqual(trigger.callCount, 1);
    });

    it('preserves the observer when the repository is unchanged', () => {
      let ops = stubOperations(repository);
      let { setRepository } = build();
      setRepository(repository);

      simulateOperation(repository, ops.fetch);
      assert.strictEqual(trigger.callCount, 1);
    });

    it('un-observes the repository when unmounting', () => {
      let ops = stubOperations(repository);
      let { unmount } = build();
      unmount();

      simulateOperation(repository, ops.fetch);
      assert.strictEqual(trigger.callCount, 0);
    });
  });

  describe('before and while loading', () => {
    it('shows the tab loading while the repository loads', async () => {
      let loadingRepo = new Repository(await cloneRepository());
      // eslint-disable-next-line jasmine/no-global-setup
      afterEach(() => loadingRepo.destroy());
      assert.isTrue(loadingRepo.isLoading());

      let { shows, container } = build(loadingRepo);
      // Record whether a blank view ("no local repository", "no remotes")
      // ever shows before the repository finishes loading. (Once loaded, it
      // has no GitHub remotes, so the tab rightly moves on to one.)
      let sawBlank = shows('.github-Blank');
      let observer = new MutationObserver(() => {
        if (loadingRepo.isLoading() && shows('.github-Blank')) sawBlank = true;
      });
      observer.observe(container, { childList: true, subtree: true });

      assert.isTrue(shows('.github-Loader'));
      await loadingRepo.getLoadPromise();
      observer.disconnect();
      assert.isFalse(sawBlank, 'a blank view while loading');
    });
  });

  describe('when absent', () => {
    it('shows the no-local view', async () => {
      let { shows } = build(Repository.absent());
      await waitForCondition(() => shows('.github-NoLocal'), 'the no-local view');
    });
  });

  describe('once loaded', () => {
    async function installRemotes(...remotes: Array<[string, string]>) {
      for (let [name, url] of remotes) {
        await repository.addRemote(name, url);
      }
    }

    let nonGitHub: [string, string] = ['no', 'git@elsewhere.com:abc/def.git'];
    let github0: [string, string] = ['yes0', 'git@github.com:user/repo0.git'];
    let github1: [string, string] = ['yes1', 'git@github.com:user/repo1.git'];

    let selectorEntries = (content: HTMLElement) =>
      Array.from(content.querySelectorAll('.github-RemoteSelector li button'), (b) => b.textContent!.split(' ')[0]);

    it('derives the subset of GitHub remotes', async () => {
      await installRemotes(nonGitHub, github0, github1);
      let { shows, content } = build();
      await waitForCondition(() => shows('.github-RemoteSelector'), 'the remote selector');
      assert.deepEqual(selectorEntries(content()!).sort(), ['yes0', 'yes1']);
    });

    it('derives the current branch', async () => {
      await installRemotes(nonGitHub, github0, github1);
      let { shows, content } = build();
      await waitForCondition(() => shows('.github-RemoteSelector'), 'the remote selector');
      let head = (await repository.getBranches()).getHeadBranch().getName();
      assert.strictEqual(content()!.querySelector('.github-RemoteSelector strong')!.textContent, head);
    });

    it('identifies the current remote from the config key', async () => {
      await repository.setConfig('atomGithub.currentRemote', 'yes1');
      await installRemotes(nonGitHub, github0, github1);
      let { shows } = build();
      await waitForCondition(() => requestBodies().some((b) => b.includes('repo1')), 'a query for repo1');
      assert.isFalse(shows('.github-RemoteSelector'));
      assert.isFalse(requestBodies().some((b) => b.includes('repo0')));
    });

    it('identifies the current remote as the only GitHub remote', async () => {
      await installRemotes(nonGitHub, github0);
      build();
      await waitForCondition(() => requestBodies().some((b) => b.includes('repo0')), 'a query for repo0');
    });

    it('identifies when there are multiple GitHub remotes available', async () => {
      await installRemotes(nonGitHub, github0, github1);
      let { shows } = build();
      await waitForCondition(() => shows('.github-RemoteSelector'), 'the remote selector');
      assert.isFalse(requestBodies().some((b) => b.includes('repo0') || b.includes('repo1')));
    });

    it('renders the controller with the token', async () => {
      await installRemotes(nonGitHub, github0);
      let { shows } = build();
      await waitForCondition(() => fetch.wasCalled, 'a GitHub query');
      let headers = new Headers((fetch.mostRecentCall.args[1] as RequestInit).headers);
      assert.strictEqual(headers.get('Authorization'), 'Bearer good-token');
      assert.isFalse(shows('.github-GithubLoginView'));
    });
  });
});
