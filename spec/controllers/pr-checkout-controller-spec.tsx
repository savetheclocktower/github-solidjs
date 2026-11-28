import { ComponentProps } from 'solid-js';
import { createStore } from 'solid-js/store';

import PullRequestCheckoutController from '../../lib/controllers/pr-checkout-controller';
import { GitError } from '../../lib/git-shell-out-strategy';
import Branch, { NULL_BRANCH } from '../../lib/models/branch';
import BranchSet from '../../lib/models/branch-set';
import EnableableOperation from '../../lib/models/enableable-operation';
import Remote from '../../lib/models/remote';
import RemoteSet from '../../lib/models/remote-set';
import Repository from '../../lib/models/repository';

import { assert, buildRepository, cloneRepository } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof PullRequestCheckoutController>;

// Port change: the "checkout-pr" metric the original's checkout cases also
// checked was removed with telemetry.

describe('PullRequestCheckoutController', () => {
  let localRepository: Repository;

  beforeEach(async () => {
    jasmine.useRealClock();
    localRepository = await buildRepository(await cloneRepository());
  });

  let pullRequest = (overrides: object = {}) => ({
    number: 1,
    headRefName: 'feature',
    headRepository: {
      name: 'github',
      url: 'https://github.com/atom/github',
      sshUrl: 'git@github.com:atom/github.git',
      owner: { login: 'atom' }
    },
    ...overrides
  });
  let headRepository = (owner: string, name: string) => ({
    name,
    url: `https://github.com/${owner}/${name}`,
    sshUrl: `git@github.com:${owner}/${name}.git`,
    owner: { login: owner }
  });

  /** Renders the controller; `op()` is the operation it last offered. */
  function build(overrides: Partial<Props> = {}) {
    let op: EnableableOperation | undefined;
    let [props, setProps] = createStore<Props>({
      repository: { name: 'github', owner: { login: 'atom' } } as never,
      pullRequest: pullRequest() as never,
      localRepository,
      isAbsent: false,
      isLoading: false,
      isPresent: true,
      isMerging: false,
      isRebasing: false,
      branches: new BranchSet([new Branch('master', NULL_BRANCH, NULL_BRANCH, true)] as never),
      remotes: new RemoteSet([new Remote('origin', 'git@github.com:atom/github.git')]),
      ...overrides,
      children: (nextOp: EnableableOperation) => {
        op = nextOp;
        return null;
      }
    } as Props);
    renderWithPulsar(() => <PullRequestCheckoutController {...props} />);
    return { setProps, op: () => op! };
  }

  it('is disabled if the repository is loading or absent', () => {
    let { op, setProps } = build({ isAbsent: true });
    assert.isFalse(op().isEnabled());
    assert.strictEqual(op().getMessage(), 'No repository found');

    setProps({ isAbsent: false, isLoading: true });
    assert.isFalse(op().isEnabled());
    assert.strictEqual(op().getMessage(), 'Loading');

    setProps({ isAbsent: false, isLoading: false, isPresent: false });
    assert.isFalse(op().isEnabled());
    assert.strictEqual(op().getMessage(), 'No repository found');
  });

  it('is disabled if the local repository is merging or rebasing', () => {
    let { op, setProps } = build({ isMerging: true });
    assert.isFalse(op().isEnabled());
    assert.strictEqual(op().getMessage(), 'Merge in progress');

    setProps({ isMerging: false, isRebasing: true });
    assert.isFalse(op().isEnabled());
    assert.strictEqual(op().getMessage(), 'Rebase in progress');
  });

  it('is disabled if the pullRequest has no headRepository', () => {
    let { op } = build({ pullRequest: pullRequest({ headRepository: null }) as never });
    assert.isFalse(op().isEnabled());
    assert.strictEqual(op().getMessage(), 'Pull request head repository does not exist');
  });

  it('is disabled if the current branch already corresponds to the pull request', () => {
    let upstream = Branch.createRemoteTracking('remotes/origin/feature', 'origin', 'refs/heads/feature');
    let { op } = build({
      pullRequest: pullRequest({ headRefName: 'feature', headRepository: headRepository('aaa', 'bbb') }) as never,
      branches: new BranchSet([new Branch('current', upstream, upstream, true)] as never),
      remotes: new RemoteSet([new Remote('origin', 'git@github.com:aaa/bbb.git')])
    });
    assert.isFalse(op().isEnabled());
    assert.strictEqual(op().getMessage(), 'Current');
  });

  it('recognizes a current branch even if it was pulled from the refs/pull/... ref', () => {
    let upstream = Branch.createRemoteTracking('remotes/origin/pull/123/head', 'origin', 'refs/pull/123/head');
    let { op } = build({
      repository: { name: 'bbb', owner: { login: 'aaa' } } as never,
      pullRequest: pullRequest({ number: 123, headRefName: 'feature', headRepository: headRepository('ccc', 'ddd') }) as never,
      branches: new BranchSet([new Branch('current', upstream, upstream, true)] as never),
      remotes: new RemoteSet([new Remote('origin', 'git@github.com:aaa/bbb.git')])
    });
    assert.isFalse(op().isEnabled());
    assert.strictEqual(op().getMessage(), 'Current');
  });

  it('creates a new remote, fetches a PR branch, and checks it out into a new local branch', async () => {
    let upstream = Branch.createRemoteTracking('remotes/origin/current', 'origin', 'refs/heads/current');
    let addRemote = spyOn(localRepository, 'addRemote').andReturn(
      Promise.resolve(new Remote('ccc', 'git@github.com:ccc/ddd.git')) as never
    );
    let fetch = spyOn(localRepository, 'fetch').andReturn(Promise.resolve() as never);
    let checkout = spyOn(localRepository, 'checkout').andReturn(Promise.resolve() as never);

    let { op } = build({
      pullRequest: pullRequest({ number: 456, headRefName: 'feature', headRepository: headRepository('ccc', 'ddd') }) as never,
      branches: new BranchSet([new Branch('current', upstream, upstream, true)] as never),
      remotes: new RemoteSet([new Remote('origin', 'git@github.com:aaa/bbb.git')])
    });
    await op().run();

    assert.deepEqual(addRemote.mostRecentCall.args, ['ccc', 'git@github.com:ccc/ddd.git']);
    assert.deepEqual(fetch.mostRecentCall.args, ['refs/heads/feature', { remoteName: 'ccc' }]);
    assert.deepEqual(checkout.mostRecentCall.args, [
      'pr-456/ccc/feature',
      { createNew: true, track: true, startPoint: 'refs/remotes/ccc/feature' }
    ]);
  });

  it('fetches a PR branch from an existing remote and checks it out into a new local branch', async () => {
    let fetch = spyOn(localRepository, 'fetch').andReturn(Promise.resolve() as never);
    let checkout = spyOn(localRepository, 'checkout').andReturn(Promise.resolve() as never);

    let { op } = build({
      pullRequest: pullRequest({ number: 789, headRefName: 'clever-name', headRepository: headRepository('ccc', 'ddd') }) as never,
      branches: new BranchSet([new Branch('current', NULL_BRANCH, NULL_BRANCH, true)] as never),
      remotes: new RemoteSet([
        new Remote('origin', 'git@github.com:aaa/bbb.git'),
        new Remote('existing', 'git@github.com:ccc/ddd.git')
      ])
    });
    await op().run();

    assert.deepEqual(fetch.mostRecentCall.args, ['refs/heads/clever-name', { remoteName: 'existing' }]);
    assert.deepEqual(checkout.mostRecentCall.args, [
      'pr-789/ccc/clever-name',
      { createNew: true, track: true, startPoint: 'refs/remotes/existing/clever-name' }
    ]);
  });

  it('checks out an existing local branch that corresponds to the pull request', async () => {
    let pull = spyOn(localRepository, 'pull').andReturn(Promise.resolve() as never);
    let checkout = spyOn(localRepository, 'checkout').andReturn(Promise.resolve() as never);
    let currentUpstream = Branch.createRemoteTracking('remotes/origin/current', 'origin', 'refs/heads/current');

    let { op } = build({
      pullRequest: pullRequest({ number: 456, headRefName: 'yes', headRepository: headRepository('ccc', 'ddd') }) as never,
      branches: new BranchSet([
        new Branch('current', currentUpstream, currentUpstream, true),
        new Branch('existing', Branch.createRemoteTracking('remotes/upstream/pull/123', 'upstream', 'refs/heads/yes')),
        new Branch('wrong/remote', Branch.createRemoteTracking('remotes/wrong/pull/123', 'wrong', 'refs/heads/yes')),
        new Branch('wrong/ref', Branch.createRemoteTracking('remotes/upstream/pull/123', 'upstream', 'refs/heads/no'))
      ] as never),
      remotes: new RemoteSet([
        new Remote('origin', 'git@github.com:aaa/bbb.git'),
        new Remote('upstream', 'git@github.com:ccc/ddd.git'),
        new Remote('wrong', 'git@github.com:eee/fff.git')
      ])
    });
    await op().run();

    assert.deepEqual(checkout.mostRecentCall.args.slice(0, 1), ['existing']);
    assert.deepEqual(pull.mostRecentCall.args, ['refs/heads/yes', { remoteName: 'upstream', ffOnly: true }]);
  });

  it('squelches git errors', async () => {
    let addRemote = spyOn(localRepository, 'addRemote').andReturn(
      Promise.reject(new GitError('handled by the pipeline', {})) as never
    );
    let { op } = build({ pullRequest: pullRequest({ headRepository: headRepository('someone', 'else') }) as never });
    await op().run();
    assert.isTrue(addRemote.wasCalled);
  });

  it('propagates non-git errors', async () => {
    let addRemote = spyOn(localRepository, 'addRemote').andReturn(
      Promise.reject(new Error('not handled by the pipeline')) as never
    );
    let { op } = build({ pullRequest: pullRequest({ headRepository: headRepository('someone', 'else') }) as never });
    await assert.isRejected(op().run(), /not handled by the pipeline/);
    assert.isTrue(addRemote.wasCalled);
  });
});
