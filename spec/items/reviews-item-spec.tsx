import ReviewsItem from '../../lib/items/reviews-item';
import ReviewsItemView from '../../lib/items/reviews-item-view';
import { getEndpoint } from '../../lib/models/endpoint';
import GitHubLoginModel from '../../lib/models/github-login-model';
import WorkdirContextPool from '../../lib/models/workdir-context-pool';
import { PACKAGE_NAME } from '../../lib/package-config';
import { InMemoryStrategy } from '../../lib/shared/keytar-strategy';

import { fakeGithub } from '../github-fakes';
import { assert, cloneRepository, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: the item is a plain class built from its URI; its view finds
// the repository (checked here through the pool). Every item serializes to
// the package's one `PaneItem` deserializer, which rebuilds it from the URI.

describe('ReviewsItem', () => {
  let params = {
    host: 'github.com',
    owner: 'atom',
    repo: 'github',
    number: 1848,
    workdir: '/some/workdir' as string | null
  };
  let build = (overrides: Partial<typeof params> = {}) => new ReviewsItem(ReviewsItem.buildURI({ ...params, ...overrides }));

  it('constructs and opens the correct URI', async () => {
    jasmine.useRealClock();
    let sub = atom.workspace.addOpener((uri) => (ReviewsItem.matches(uri) ? (new ReviewsItem(uri) as never) : undefined));
    let item = (await atom.workspace.open(ReviewsItem.buildURI(params))) as unknown as ReviewsItem;
    assert.isTrue(item instanceof ReviewsItem);
    assert.strictEqual(item.owner, 'atom');
    assert.strictEqual(item.repo, 'github');
    assert.strictEqual(item.number, 1848);
    sub.dispose();
  });

  describe('finding its repository', () => {
    let pool: WorkdirContextPool;

    beforeEach(() => {
      jasmine.useRealClock();
      spyOn(console, 'warn'); // InMemoryStrategy warns that it's in use.
      fakeGithub();
      pool = new WorkdirContextPool({ window, workspace: atom.workspace });
    });

    afterEach(() => pool.clear());

    async function render(item: ReviewsItem) {
      // Logged in, so the container gets as far as reading the repository.
      let loginModel = new GitHubLoginModel(InMemoryStrategy);
      await loginModel.setToken(getEndpoint('github.com').getLoginAccount(), 'good-token');
      renderWithPulsar(() => <ReviewsItemView item={item} workdirContextPool={pool} loginModel={loginModel} />);
    }

    it('locates the repository from the context pool', async () => {
      let workdir = await cloneRepository();
      let repository = pool.add(workdir).getRepository();
      let add = spyOn(pool, 'add').andCallThrough();

      await render(build({ workdir }));

      await waitForCondition(() => add.wasCalled, 'the view looks up its repository');
      assert.strictEqual(add.mostRecentCall.args[0], workdir);
      assert.strictEqual(pool.getContext(workdir).getRepository(), repository);
    });

    it('uses an absent repository if no workdir is provided', async () => {
      let add = spyOn(pool, 'add').andCallThrough();
      await render(build({ workdir: null }));
      await new Promise((resolve) => setTimeout(resolve, 100));
      assert.isFalse(add.wasCalled);
    });
  });

  it('returns a title containing the pull request number', () => {
    assert.strictEqual(build({ number: 1234 }).getTitle(), 'Reviews #1234');
  });

  it('may be destroyed once', () => {
    let item = build();
    let callback = jasmine.createSpy('callback');
    let sub = item.onDidDestroy(callback);
    item.destroy();
    item.destroy();
    assert.strictEqual(callback.callCount, 1);
    sub.dispose();
  });

  it('serializes itself so that it can be rebuilt from its URI', () => {
    let item = build({ host: 'github.horse', owner: 'atom', repo: 'atom', number: 12, workdir: '/here' });
    assert.deepEqual(item.serialize(), {
      deserializer: `${PACKAGE_NAME}:PaneItem`,
      uri: 'atomx-github-solidjs://reviews/github.horse/atom/atom/12?workdir=%2Fhere'
    });
    let copy = new ReviewsItem(item.serialize().uri);
    assert.strictEqual(copy.host, 'github.horse');
    assert.strictEqual(copy.number, 12);
    assert.strictEqual(copy.getWorkingDirectory(), '/here');
  });

  it('jumps to thread', () => {
    let item = build();
    assert.isNull(item.getInitialThreadId());

    item.jumpToThread('an-id');
    assert.strictEqual(item.getInitialThreadId(), 'an-id');

    // Jumping to the same thread again still ends on it (clearing first, so
    // the view scrolls again).
    item.jumpToThread('an-id');
    assert.strictEqual(item.getInitialThreadId(), 'an-id');
  });
});
