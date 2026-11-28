import { Disposable } from 'atom';
import { fireEvent } from '@solidjs/testing-library';
import { ComponentProps } from 'solid-js';
import temp from 'temp';

import GitHubTabController from '../../lib/controllers/github-tab-controller';
import { NULL_BRANCH } from '../../lib/models/branch';
import BranchSet from '../../lib/models/branch-set';
import { getEndpoint } from '../../lib/models/endpoint';
import GitHubLoginModel from '../../lib/models/github-login-model';
import Refresher from '../../lib/models/refresher';
import Remote, { NULL_REMOTE } from '../../lib/models/remote';
import RemoteSet from '../../lib/models/remote-set';
import Repository from '../../lib/models/repository';
import { InMemoryStrategy, UNAUTHENTICATED } from '../../lib/shared/keytar-strategy';

import { assert, buildRepository, cloneRepository, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof GitHubTabController>;

// Port changes: the controller's handlers are reached through the rendered
// tab (the remote selector, the "publish" prompt, the login view, the error
// view's logout button) rather than the view's props. The endpoint is
// observed through login, which stores the token under the current
// endpoint's account. Dropped: login/logout metrics (telemetry removed).
// Deferred: "pushes a branch" is reachable only through RemoteController's
// pull request tile, which needs two more GitHub queries and opens a
// browser; the RemoteController spec covers that path.

describe('GitHubTabController', () => {
  let repository: Repository;
  let loginModel: GitHubLoginModel;
  const DOTCOM = getEndpoint('github.com');

  beforeEach(async () => {
    jasmine.useRealClock();
    spyOn(console, 'warn'); // InMemoryStrategy warns that it's in use.
    spyOn(window, 'fetch').andReturn(new Promise(() => {}) as never);
    loginModel = new GitHubLoginModel(InMemoryStrategy);
    repository = await buildRepository(await cloneRepository());
  });

  function build(overrides: Partial<Props> = {}) {
    let repo = overrides.repository ?? repository;
    let props = {
      refresher: new Refresher(),
      loginModel,
      token: '1234',
      workingDirectory: repo.getWorkingDirectoryPath(),
      repository: repo,
      allRemotes: new RemoteSet(),
      githubRemotes: new RemoteSet(),
      currentRemote: NULL_REMOTE,
      branches: new BranchSet(),
      currentBranch: NULL_BRANCH,
      aheadCount: 0,
      manyRemotesAvailable: false,
      pushInProgress: false,
      isLoading: false,
      currentWorkDir: repo.getWorkingDirectoryPath() ?? undefined,
      changeWorkingDirectory: async () => {},
      setContextLock: async () => {},
      contextLocked: false,
      onDidChangeWorkDirs: () => new Disposable(),
      getCurrentWorkDirs: () => [],
      openCreateDialog: () => {},
      openPublishDialog: () => {},
      openCloneDialog: () => {},
      openGitTab: () => {},
      ...overrides
    } as Props;
    let result = renderWithPulsar(() => <GitHubTabController {...props} />);
    let button = (pattern: RegExp) =>
      Array.from(result.container.querySelectorAll<HTMLButtonElement>('button')).find((b) => pattern.test(b.textContent!));
    return { ...result, button };
  }

  /** Logs in through the login view with `token`. */
  async function logInThroughView(h: ReturnType<typeof build>, token: string) {
    fireEvent.click(h.button(/^\s*Login\s*$/)!);
    let input = h.container.querySelector<HTMLInputElement>('.github-GithubLoginView input[type="text"]')!;
    input.value = token;
    fireEvent.input(input);
    fireEvent.click(h.button(/^\s*Login\s*$/)!);
  }

  describe('derived view props', () => {
    it('logs in against the endpoint of the current GitHub remote when one exists', async () => {
      let remote = new Remote('hub', 'git@github.com:some/repo.git');
      let h = build({ token: UNAUTHENTICATED, currentRemote: remote });
      await logInThroughView(h, 'good-token');
      await waitForCondition(async () => (await loginModel.getToken(remote.getEndpoint()!.getLoginAccount())) === 'good-token', 'token stored');
    });

    it('defaults the endpoint to dotcom', async () => {
      let h = build({ token: UNAUTHENTICATED, currentRemote: NULL_REMOTE });
      await logInThroughView(h, 'good-token');
      await waitForCondition(async () => (await loginModel.getToken(DOTCOM.getLoginAccount())) === 'good-token', 'token stored');
    });
  });

  describe('actions', () => {
    it('chooses a remote', async () => {
      let setConfig = spyOn(repository, 'setConfig').andReturn(Promise.resolve() as never);
      let remote = new Remote('aaa', 'git@github.com:aaa/aaa.git');
      let { container } = build({ githubRemotes: new RemoteSet([remote]), manyRemotesAvailable: true });

      let link = Array.from(container.querySelectorAll<HTMLElement>('.github-RemoteSelector a, .github-RemoteSelector button')).find(
        (el) => el.textContent!.includes('aaa')
      )!;
      let event = new MouseEvent('click', { bubbles: true, cancelable: true });
      link.dispatchEvent(event);

      assert.isTrue(event.defaultPrevented);
      assert.deepEqual(setConfig.mostRecentCall.args, ['atomGithub.currentRemote', 'aaa']);
    });

    it('opens the publish dialog on the active repository', async () => {
      let empty = await buildRepository(temp.mkdirSync());
      let openPublishDialog = jasmine.createSpy('openPublishDialog');
      let h = build({ repository: empty, openPublishDialog });

      fireEvent.click(h.button(/publish on GitHub/i)!);

      assert.strictEqual(openPublishDialog.mostRecentCall.args[0], empty);
    });

    it('handles a login', async () => {
      let h = build({ token: UNAUTHENTICATED });
      await logInThroughView(h, 'good-token');
      await waitForCondition(async () => (await loginModel.getToken(DOTCOM.getLoginAccount())) === 'good-token', 'token stored');
    });

    it('handles a logout', async () => {
      await loginModel.setToken(DOTCOM.getLoginAccount(), 'good-token');
      // A token that couldn't be used shows an error view, with a logout button.
      let h = build({ token: new Error('keychain trouble') as never });

      await waitForCondition(() => !!h.button(/Logout/i), 'the logout button');
      fireEvent.click(h.button(/Logout/i)!);

      await waitForCondition(async () => (await loginModel.getToken(DOTCOM.getLoginAccount())) === UNAUTHENTICATED, 'token removed');
    });
  });
});
