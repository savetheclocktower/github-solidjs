import { fireEvent } from '@solidjs/testing-library';

import IssueishDetailItem, { SubTab } from '../../lib/items/issueish-detail-item';
import IssueishDetailItemView from '../../lib/items/issueish-detail-item-view';
import { getEndpoint } from '../../lib/models/endpoint';
import GitHubLoginModel from '../../lib/models/github-login-model';
import Repository from '../../lib/models/repository';
import WorkdirContextPool from '../../lib/models/workdir-context-pool';
import { commandName, PACKAGE_NAME } from '../../lib/package-config';
import { InMemoryStrategy } from '../../lib/shared/keytar-strategy';

import { fakeGithub } from '../github-fakes';
import { assert, cloneRepository, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';
import { page } from '../review-fakes';
import { itBehavesLikeABasePaneItem } from './shared-pane-item-behavior';

// Port changes: the item is a plain class built from its URI, and switching
// lives in its view, so the switching cases render the view against a fake
// GitHub. They switch by running "open link in this tab" on an issue link
// in the body, and read the issueish from the container's query variables
// and the repository from whichever `Repository` the container reads branches
// from. They use github.com throughout (other hosts need their own login).
// The selected tab isn't part of the URI; it's serialized beside it.
// Pending state and find-and-replace come from the shared BasePaneItem cases.
// Dropped: "records an event after switching" (telemetry removed). The tab
// navigation cases check the selected tab; `initChangedFilePath` isn't
// observable outside the Files tab.

describe('IssueishDetailItem', () => {
  let params = { host: 'one.com', owner: 'me', repo: 'code', number: 400, workdir: '/some/dir' as string | null };
  let build = (overrides: Partial<typeof params> = {}) =>
    new IssueishDetailItem(IssueishDetailItem.buildURI({ ...params, ...overrides }));

  itBehavesLikeABasePaneItem(() => build());

  it('renders within the workspace center', async () => {
    jasmine.useRealClock();
    let sub = atom.workspace.addOpener((uri) =>
      IssueishDetailItem.matches(uri) ? (new IssueishDetailItem(uri) as never) : undefined
    );
    let uri = IssueishDetailItem.buildURI(params);
    let item = (await atom.workspace.open(uri)) as unknown as IssueishDetailItem;
    assert.include(atom.workspace.getCenter().getPaneItems().map((i) => (i as IssueishDetailItem).getURI?.()), uri);
    assert.strictEqual(item.getURI(), uri);
    assert.strictEqual(item.getTitle(), 'me/code#400');
    sub.dispose();
  });

  it('reconstitutes its original URI', () => {
    let item = new IssueishDetailItem(IssueishDetailItem.buildURI({ ...params, number: 1337 }), SubTab.BUILD_STATUS);
    let uri = IssueishDetailItem.buildURI({ ...params, number: 1337 });
    assert.strictEqual(item.getURI(), uri);
    assert.deepEqual(item.serialize(), { deserializer: `${PACKAGE_NAME}:PaneItem`, uri, selectedTab: SubTab.BUILD_STATUS });
  });

  it('broadcasts title changes', () => {
    let item = build({ owner: 'user', repo: 'repo', number: 1 });
    assert.strictEqual(item.getTitle(), 'user/repo#1');
    let handler = jasmine.createSpy('handler');
    let sub = item.onDidChangeTitle(handler);

    item.setTitle('SUP');
    assert.strictEqual(handler.callCount, 1);
    assert.strictEqual(item.getTitle(), 'SUP');
    item.setTitle('SUP');
    assert.strictEqual(handler.callCount, 1);
    sub.dispose();
  });

  describe('its view', () => {
    let pool: WorkdirContextPool;
    let loginModel: GitHubLoginModel;
    let github: ReturnType<typeof fakeGithub>;
    let atomGithubRepo: Repository;
    let atomAtomRepo: Repository;
    /** Every repository the container has read branches from, in order. */
    let branchReads: Repository[];

    let issue = (owner: string, repo: string, number: number) => ({
      __typename: 'Issue',
      id: `${owner}/${repo}#${number}`,
      url: `https://github.com/${owner}/${repo}/issues/${number}`,
      state: 'OPEN',
      number,
      title: 'an issue',
      bodyHTML: '<a class="issue-link" href="https://github.com/you/switched/issues/2">link</a>',
      author: null,
      reactionGroups: [],
      viewerCanReact: false
    });
    let pullRequest = (owner: string, repo: string, number: number) => ({
      ...issue(owner, repo, number),
      __typename: 'PullRequest',
      url: `https://github.com/${owner}/${repo}/pull/${number}`,
      isCrossRepository: false,
      changedFiles: 0,
      baseRefName: 'master',
      headRefName: 'feature',
      countedCommits: { totalCount: 0 },
      commits: page([]),
      recentCommits: { edges: [] },
      headRepository: null,
      reviews: page([]),
      reviewThreads: page([])
    });

    beforeEach(async () => {
      jasmine.useRealClock();
      spyOn(console, 'warn'); // InMemoryStrategy warns that it's in use.
      pool = new WorkdirContextPool({ window, workspace: atom.workspace });
      loginModel = new GitHubLoginModel(InMemoryStrategy);
      await loginModel.setToken(getEndpoint('github.com').getLoginAccount(), 'good-token');

      atomGithubRepo = pool.add(await cloneRepository()).getRepository();
      await atomGithubRepo.getLoadPromise();
      await atomGithubRepo.addRemote('upstream', 'git@github.com:atom/github.git');
      atomAtomRepo = pool.add(await cloneRepository()).getRepository();
      await atomAtomRepo.getLoadPromise();
      await atomAtomRepo.addRemote('upstream', 'https://github.com/atom/atom.git');

      github = fakeGithub({
        issueishDetailContainerQuery: (vars) => ({
          data: {
            repository: {
              __typename: 'Repository',
              id: 'repo',
              name: vars.repoName,
              owner: { login: vars.repoOwner },
              issueish: (vars.repoName === 'prs' ? pullRequest : issue)(
                String(vars.repoOwner),
                String(vars.repoName),
                Number(vars.issueishNumber)
              )
            }
          }
        })
      });

      branchReads = [];
      let getBranches = Repository.prototype.getBranches;
      spyOn(Repository.prototype, 'getBranches').andCallFake(function (this: Repository) {
        branchReads.push(this);
        return getBranches.call(this);
      });
    });

    afterEach(() => pool.clear());

    function render(item: IssueishDetailItem) {
      let result = renderWithPulsar(() => <IssueishDetailItemView item={item} workdirContextPool={pool} loginModel={loginModel} />);
      return result;
    }
    let open = (overrides: Partial<typeof params>) => {
      let item = build({ host: 'github.com', ...overrides });
      return { item, ...render(item) };
    };

    /** The issueish the container most recently asked GitHub for. */
    let lastQueried = () => {
      let requests = github.requestsFor('issueishDetailContainerQuery');
      let { variables } = requests[requests.length - 1] ?? { variables: {} };
      return [variables.repoOwner, variables.repoName, variables.issueishNumber];
    };
    let waitForQuery = (owner: string, repo: string, number: number) =>
      waitForCondition(
        () => JSON.stringify(lastQueried()) === JSON.stringify([owner, repo, number]),
        `a query for ${owner}/${repo}#${number}`
      );
    let waitForRepository = (repository: Repository) =>
      waitForCondition(() => branchReads[branchReads.length - 1] === repository, 'the repository');

    /** Switches by running "open link in this tab" on a link to `url`. */
    async function switchTo(container: HTMLElement, url: string) {
      await waitForCondition(() => !!container.querySelector('.issue-link'), 'an issue link');
      let link = container.querySelector<HTMLAnchorElement>('.issue-link')!;
      link.dataset.url = url;
      atom.commands.dispatch(link, commandName('open-link-in-this-tab'));
    }

    it('automatically switches when opened with an empty workdir', async () => {
      let { item } = open({ owner: 'atom', repo: 'atom', number: 500, workdir: null });
      assert.strictEqual(item.getWorkingDirectory(), '');
      await waitForRepository(atomAtomRepo);
    });

    it('switches to a different issueish', async () => {
      let { container } = open({ owner: 'me', repo: 'original', number: 1 });
      await waitForQuery('me', 'original', 1);

      await switchTo(container, 'https://github.com/you/switched/issues/2');
      await waitForQuery('you', 'switched', 2);
    });

    it('changes the active repository when its issueish changes', async () => {
      let { container } = open({ owner: 'me', repo: 'original', number: 1 });
      await waitForQuery('me', 'original', 1);

      await switchTo(container, 'https://github.com/atom/github/issues/2');
      await waitForQuery('atom', 'github', 2);
      await waitForRepository(atomGithubRepo);

      await switchTo(container, 'https://github.com/atom/atom/issues/100');
      await waitForQuery('atom', 'atom', 100);
      await waitForRepository(atomAtomRepo);
    });

    it('reverts to an absent repository when no matching repository is found', async () => {
      let { container } = open({ owner: 'atom', repo: 'atom', number: 5, workdir: atomAtomRepo.getWorkingDirectoryPath() });
      await waitForRepository(atomAtomRepo);

      await switchTo(container, 'https://github.com/another/repo/issues/100');
      await waitForQuery('another', 'repo', 100);
      await waitForCondition(() => branchReads[branchReads.length - 1]?.isAbsent(), 'an absent repository');
    });

    it('aborts a repository swap when pre-empted', async () => {
      let { container } = open({ owner: 'another', repo: 'repo', number: 5 });
      await waitForQuery('another', 'repo', 5);

      // Hold the first lookup until the second has finished.
      let getMatchingContext = pool.getMatchingContext.bind(pool);
      let release0: () => void = () => {};
      let held = new Promise<void>((resolve) => (release0 = resolve));
      spyOn(pool, 'getMatchingContext').andCallFake(async (host: string, owner: string, repo: string) => {
        if (repo === 'github') await held;
        return getMatchingContext(host, owner, repo);
      });

      await switchTo(container, 'https://github.com/atom/github/issues/100');
      await switchTo(container, 'https://github.com/atom/atom/issues/200');
      await waitForQuery('atom', 'atom', 200);
      release0();
      await new Promise((resolve) => setTimeout(resolve, 200));

      assert.deepEqual(lastQueried(), ['atom', 'atom', 200]);
      await waitForRepository(atomAtomRepo);
    });

    it('reverts to an absent repository when multiple potential repositories are found', async () => {
      let repo = pool.add(await cloneRepository()).getRepository();
      await repo.getLoadPromise();
      await repo.addRemote('upstream', 'https://github.com/atom/atom.git');

      let { container } = open({ owner: 'me', repo: 'original', number: 1 });
      await waitForQuery('me', 'original', 1);

      await switchTo(container, 'https://github.com/atom/atom/issues/100');
      await waitForQuery('atom', 'atom', 100);
      await waitForCondition(() => branchReads[branchReads.length - 1]?.isAbsent(), 'an absent repository');
    });

    it('preserves the current repository when switching if possible, even if others match', async () => {
      let repo = pool.add(await cloneRepository()).getRepository();
      await repo.getLoadPromise();
      await repo.addRemote('upstream', 'https://github.com/atom/atom.git');

      let { container } = open({ owner: 'atom', repo: 'atom', number: 1, workdir: repo.getWorkingDirectoryPath() });
      await waitForRepository(repo);

      await switchTo(container, 'https://github.com/atom/atom/issues/100');
      await waitForQuery('atom', 'atom', 100);
      await new Promise((resolve) => setTimeout(resolve, 200));
      assert.strictEqual(branchReads[branchReads.length - 1], repo);
    });

    it('keeps its original URI after switching', async () => {
      let { item, container } = open({ owner: 'me', repo: 'original', number: 1337 });
      let uri = item.getURI();
      await switchTo(container, 'https://github.com/you/switched/issues/2');
      await waitForQuery('you', 'switched', 2);
      assert.strictEqual(item.getURI(), uri);
      assert.strictEqual(item.serialize().uri, uri);
    });

    it('reports the issueish title to the item', async () => {
      let { item } = open({ owner: 'user', repo: 'repo', number: 1 });
      await waitForCondition(() => item.getTitle() === 'Issue: user/repo#1 — an issue', 'the title');
    });

    describe('tab navigation', () => {
      it("opens the files tab if it isn't already opened", async () => {
        let { item, container } = open({ owner: 'dolphin', repo: 'prs', number: 1337 });
        await waitForCondition(() => !!container.querySelector('.github-tab'), 'the tabs');

        item.openFilesTab({ changedFilePath: 'dir/file', changedFilePosition: 100 });
        await waitForCondition(() => item.selectedTab === SubTab.FILES, 'the files tab');
        let selected = container.querySelector('.github-tab[aria-selected="true"]')!;
        assert.match(selected.textContent!, /Files/);
      });

      it('changes tabs when another is selected', async () => {
        let { item, container } = open({ owner: 'dolphin', repo: 'prs', number: 1337 });
        await waitForCondition(() => !!container.querySelector('.github-tab'), 'the tabs');
        item.openFilesTab({ changedFilePath: 'anotherfile', changedFilePosition: 420 });
        await waitForCondition(() => item.selectedTab === SubTab.FILES, 'the files tab');

        fireEvent.click(container.querySelectorAll('.github-tab')[SubTab.BUILD_STATUS]);
        await waitForCondition(() => item.selectedTab === SubTab.BUILD_STATUS, 'the build status tab');
      });
    });
  });
});
