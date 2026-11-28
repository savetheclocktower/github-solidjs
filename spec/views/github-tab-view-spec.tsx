import { Disposable } from 'atom';
import { fireEvent } from '@solidjs/testing-library';
import { ComponentProps } from 'solid-js';
import temp from 'temp';

import { GithubClientProvider } from '../../lib/hooks/use-github-client';
import Branch, { NULL_BRANCH } from '../../lib/models/branch';
import BranchSet from '../../lib/models/branch-set';
import { getEndpoint } from '../../lib/models/endpoint';
import Refresher from '../../lib/models/refresher';
import Remote, { NULL_REMOTE } from '../../lib/models/remote';
import RemoteSet from '../../lib/models/remote-set';
import Repository from '../../lib/models/repository';
import { INSUFFICIENT, UNAUTHENTICATED } from '../../lib/shared/keytar-strategy';
import GitHubTabView from '../../lib/views/github-tab-view';

import { assert, buildRepository, cloneRepository, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof GitHubTabView>;

// Port changes: what's rendered is checked in the DOM (each view's root
// class) instead of by component name. GitHub never answers (`fetch` is
// stubbed to hang), so views that query it stay loading. "Renders a
// RemoteContainer" checks that the remote's view appears; pushing from it is
// covered by the RemoteController spec.

describe('GitHubTabView', () => {
  beforeEach(() => {
    jasmine.useRealClock();
    spyOn(window, 'fetch').andReturn(new Promise(() => {}) as never);
  });

  function build(overrides: Partial<Props> = {}) {
    let repository = overrides.repository ?? Repository.absent();
    let props = {
      refresher: new Refresher(),
      endpoint: getEndpoint('github.com'),
      token: '1234',
      workingDirectory: repository.getWorkingDirectoryPath() ?? undefined,
      getCurrentWorkDirs: () => [],
      changeWorkingDirectory: async () => {},
      contextLocked: false,
      setContextLock: async () => {},
      repository,
      remotes: new RemoteSet(),
      currentRemote: NULL_REMOTE,
      manyRemotesAvailable: false,
      isLoading: false,
      branches: new BranchSet(),
      currentBranch: NULL_BRANCH,
      pushInProgress: false,
      handleLogin: () => {},
      handleLogout: () => {},
      handleTokenRetry: () => {},
      handlePushBranch: () => {},
      handleRemoteSelect: async () => {},
      onDidChangeWorkDirs: () => new Disposable(),
      openCreateDialog: () => {},
      openBoundPublishDialog: () => {},
      openCloneDialog: () => {},
      openGitTab: () => {},
      ...overrides
    } as Props;
    // GitHubTabController provides the client around the view.
    let result = renderWithPulsar(() => (
      <GithubClientProvider token={typeof props.token === 'string' ? props.token : null}>
        <GitHubTabView {...props} />
      </GithubClientProvider>
    ));
    let content = () => result.container.querySelector<HTMLElement>('.github-GitHub-content')!;
    let shows = (selector: string) => !!content().querySelector(selector);
    return { ...result, content, shows };
  }

  it('renders a LoadingView if the token is still loading', () => {
    assert.isTrue(build({ token: null }).shows('.github-Loader'));
  });

  it('renders a login view if the token is missing or incorrect', () => {
    assert.isTrue(build({ token: UNAUTHENTICATED }).shows('.github-GithubLoginView'));
  });

  it('renders a login view with a custom message if the token has insufficient scopes', () => {
    let { shows, content } = build({ token: INSUFFICIENT });
    assert.isTrue(shows('.github-GithubLoginView'));
    assert.include(content().textContent!, 'no longer has sufficient authorizations');
  });

  it('renders an error view if there was an error acquiring the token', () => {
    let handleTokenRetry = jasmine.createSpy('handleTokenRetry');
    let { content } = build({ token: new Error('oh no') as never, handleTokenRetry });
    assert.include(content().textContent!, 'oh no');
    let retry = Array.from(content().querySelectorAll('button')).find((b) => /Try Again|Retry/i.test(b.textContent!));
    assert.isDefined(retry);
    fireEvent.click(retry!);
    assert.isTrue(handleTokenRetry.wasCalled);
  });

  it('renders a LoadingView if data is still loading', () => {
    assert.isTrue(build({ isLoading: true }).shows('.github-Loader'));
  });

  it('renders a no-local view when no local repository is found', () => {
    assert.isTrue(build({ repository: Repository.absent() }).shows('.github-NoLocal'));
  });

  it('renders a uninitialized view when a local repository is not initialized', async () => {
    let repository = await buildRepository(temp.mkdirSync());
    assert.isTrue(build({ repository }).shows('.github-Local-Uninit'));
  });

  it('renders a no-remote view when the local repository has no remotes', async () => {
    let repository = await buildRepository(await cloneRepository());
    assert.isTrue(build({ repository, currentRemote: NULL_REMOTE, manyRemotesAvailable: false }).shows('.github-Local-NoRemotes'));
  });

  it('renders a RemoteContainer if a remote has been chosen', async () => {
    let repository = await buildRepository(await cloneRepository());
    let currentRemote = new Remote('aaa', 'git@github.com:aaa/bbb.git');
    let { shows } = build({ repository, currentRemote, currentBranch: new Branch('bbb') });
    // None of the other views; the remote's own view is loading from GitHub.
    assert.isFalse(shows('.github-Blank'));
    assert.isFalse(shows('.github-RemoteSelector'));
    await waitForCondition(() => shows('.github-Loader'), 'the remote loading');
  });

  it('renders a RemoteSelectorView when many remote choices are available', async () => {
    let repository = await buildRepository(await cloneRepository());
    let remote = new Remote('upstream', 'git@github.com:aaa/bbb.git');
    let remotes = new RemoteSet([remote]);
    let handleRemoteSelect = jasmine.createSpy('handleRemoteSelect').andReturn(Promise.resolve());
    let { shows, content } = build({ repository, remotes, currentRemote: NULL_REMOTE, manyRemotesAvailable: true, handleRemoteSelect });

    assert.isTrue(shows('.github-RemoteSelector'));
    let link = Array.from(content().querySelectorAll<HTMLElement>('.github-RemoteSelector a, .github-RemoteSelector button')).find(
      (el) => el.textContent!.includes('upstream')
    )!;
    fireEvent.click(link);
    assert.isTrue(handleRemoteSelect.wasCalled);
    assert.strictEqual(handleRemoteSelect.mostRecentCall.args[1], remote);
  });

  it('calls changeWorkingDirectory when a project is selected', () => {
    let changeWorkingDirectory = jasmine.createSpy('changeWorkingDirectory').andReturn(Promise.resolve());
    let { container } = build({
      currentRemote: new Remote('aaa', 'git@github.com:aaa/bbb.git'),
      changeWorkingDirectory,
      getCurrentWorkDirs: () => ['/one', '/some-path'],
      token: UNAUTHENTICATED
    });
    let select = container.querySelector<HTMLSelectElement>('.github-Project-path')!;
    select.value = '/some-path';
    fireEvent.change(select);
    assert.deepEqual(changeWorkingDirectory.mostRecentCall?.args, ['/some-path']);
  });
});
