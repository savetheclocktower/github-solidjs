import fs from 'fs-extra';
import path from 'path';
import temp from 'temp';
import { createSignal } from 'solid-js';

import RootController, { RootControllerProps } from '../../lib/controllers/root-controller';
import { DialogRequests } from '../../lib/controllers/dialogs-controller';
import { TabTracker } from '../../lib/controllers/tab-tracker';
import getRepoPipelineManager from '../../lib/get-repo-pipeline-manager';
import { PromptCallback } from '../../lib/git-prompt-server';
import ChangedFileItem from '../../lib/items/changed-file-item';
import CommitDetailItem from '../../lib/items/commit-detail-item';
import CommitPreviewItem from '../../lib/items/commit-preview-item';
import GitTabItem from '../../lib/items/git-tab-item';
import IssueishDetailItem from '../../lib/items/issueish-detail-item';
import ResolutionProgress from '../../lib/models/conflicts/resolution-progress';
import { getEndpoint } from '../../lib/models/endpoint';
import GitHubLoginModel from '../../lib/models/github-login-model';
import Repository from '../../lib/models/repository';
import WorkdirContextPool from '../../lib/models/workdir-context-pool';
import { commandName } from '../../lib/package-config';
import { InMemoryStrategy } from '../../lib/shared/keytar-strategy';
import Switchboard from '../../lib/switchboard';
import { assert, buildRepository, calledWith, cloneRepository, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

type DialogRequestFactory = keyof typeof DialogRequests;

describe('RootController', () => {
  let pipelineManager: ReturnType<typeof getRepoPipelineManager>;
  let loginModel: GitHubLoginModel;
  let initialize: jasmine.Spy;
  let clone: jasmine.Spy;
  let openCredentialsDialog: PromptCallback;

  beforeEach(() => {
    jasmine.useRealClock();
    pipelineManager = getRepoPipelineManager({
      confirm: atom.confirm.bind(atom),
      notifications: atom.notifications,
      workspace: atom.workspace
    });
    spyOn(console, 'warn'); // InMemoryStrategy warns that it's in use.
    loginModel = new GitHubLoginModel(InMemoryStrategy);
    initialize = jasmine.createSpy('initialize').andCallFake(async () => {});
    clone = jasmine.createSpy('clone').andCallFake(async () => {});
  });

  /** Renders a RootController; `setRepository` swaps its repository. */
  function render(overrides: Partial<RootControllerProps> = {}) {
    let [repository, setRepository] = createSignal(
      overrides.repository ?? Repository.absent({ pipelineManager })
    );
    let props: RootControllerProps = {
      registerCredentialsDialog: (open) => (openCredentialsDialog = open),
      loginModel,
      workdirContextPool: new WorkdirContextPool({ window, workspace: atom.workspace }),
      resolutionProgress: new ResolutionProgress(),
      initialize,
      clone,
      switchboard: new Switchboard(),
      startOpen: false,
      startRevealed: false,
      startupDecided: true,
      currentWorkDir: '',
      contextLocked: false,
      changeWorkingDirectory: async () => {},
      setContextLock: async () => {},
      pipelineManager,
      ...overrides,
      get repository() {
        return repository();
      }
    } as RootControllerProps;
    let result = renderWithPulsar(() => <RootController {...props} />);
    return { ...result, setRepository };
  }

  let workspaceElement = () => atom.views.getView(atom.workspace);
  let dispatch = (command: string) => atom.commands.dispatch(workspaceElement(), command);
  let dialog = () => document.querySelector('.github-Dialog');

  /**
   * Wraps a DialogRequests factory to record the requests it returns, which
   * Jasmine 1's spies don't.
   */
  function recordRequests(kind: DialogRequestFactory) {
    let made: Array<{
      identifier: string;
      getParams(): Record<string, unknown>;
      accept(...args: unknown[]): unknown;
      cancel(...args: unknown[]): unknown;
    }> = [];
    let original = (DialogRequests[kind] as (...args: unknown[]) => unknown).bind(DialogRequests);
    spyOn(DialogRequests, kind as never).andCallFake(((...args: unknown[]) => {
      let request = original(...args) as (typeof made)[number];
      made.push(request);
      return request;
    }) as never);
    return {
      latest() {
        assert.isTrue(made.length > 0, `a ${kind} dialog request`);
        return made[made.length - 1];
      },
      count: () => made.length
    };
  }

  /** Waits for the open dialog to close. */
  let closed = () => waitForCondition(() => dialog() === null, 'the dialog to close');

  describe('initial dock item visibility', () => {
    it('does not reveal the dock when startRevealed is false', async () => {
      let repository = await buildRepository(await cloneRepository('multiple-commits'));
      render({ repository, startOpen: false, startRevealed: false });
      await new Promise((resolve) => setTimeout(resolve, 50));

      assert.isUndefined(atom.workspace.paneForURI(GitTabItem.buildURI()));
      assert.isUndefined(atom.workspace.getActivePaneItem());
      assert.isFalse(atom.workspace.getRightDock().isVisible());
    });

    it('is visible but not focused when startRevealed is true', async () => {
      let repository = await buildRepository(await cloneRepository('multiple-commits'));
      render({ repository, startOpen: true, startRevealed: true });

      await waitForCondition(() => atom.workspace.getRightDock().isVisible(), 'the right dock');
      assert.isDefined(atom.workspace.paneForURI(GitTabItem.buildURI()));
      assert.isUndefined(atom.workspace.getActivePaneItem());
    });
  });

  describe('the initialize dialog', () => {
    it('opens from its command, defaulting to the project home directory', async () => {
      let requests = recordRequests('init');
      let projectHome = path.join('/home/me/src');
      let get = atom.config.get.bind(atom.config);
      spyOn(atom.config, 'get').andCallFake(((key: string) =>
        key === 'core.projectHome' ? projectHome : get(key)) as never);
      // Otherwise the spec window's project directory, which has no
      // repository, is chosen first.
      atom.project.setPaths([]);
      render();

      dispatch(commandName('initialize'));

      await waitForCondition(() => requests.count() > 0);
      assert.strictEqual(requests.latest().identifier, 'init');
      assert.strictEqual(requests.latest().getParams().dirPath, projectHome);
    });

    it('defaults to the project directory holding the open file, if there is one', async () => {
      let requests = recordRequests('init');
      let noRepo0 = temp.mkdirSync('root-controller-');
      let noRepo1 = temp.mkdirSync('root-controller-');
      let filePath = path.join(noRepo1, 'file.txt');
      await fs.writeFile(filePath, 'stuff\n');
      atom.project.setPaths([noRepo0, noRepo1]);
      await atom.workspace.open(filePath);
      render();

      dispatch(commandName('initialize'));

      await waitForCondition(() => requests.count() > 0);
      assert.strictEqual(fs.realpathSync(requests.latest().getParams().dirPath as string), fs.realpathSync(noRepo1));
    });

    it('defaults to the first project directory without a repository', async () => {
      let requests = recordRequests('init');
      let withRepo = await cloneRepository();
      let noRepo0 = temp.mkdirSync('root-controller-');
      let noRepo1 = temp.mkdirSync('root-controller-');
      atom.project.setPaths([withRepo, noRepo0, noRepo1]);
      render();

      dispatch(commandName('initialize'));

      await waitForCondition(() => requests.count() > 0);
      assert.strictEqual(
        fs.realpathSync(requests.latest().getParams().dirPath as string),
        fs.realpathSync(noRepo0)
      );
    });

    it('initializes the chosen directory on accept, then closes', async () => {
      let requests = recordRequests('init');
      render();
      dispatch(commandName('initialize'));
      await waitForCondition(() => requests.count() > 0);
      await waitForCondition(() => dialog() !== null, 'the dialog');

      await requests.latest().accept(path.join('/home/me/src'), 'sha256');

      assert.isTrue(initialize.wasCalled);
      assert.strictEqual(initialize.mostRecentCall.args[0], path.join('/home/me/src'));
      assert.deepEqual(initialize.mostRecentCall.args[2], { objectFormat: 'sha256' });
      await closed();
    });

    it("preselects git's default hash algorithm", async () => {
      let saved = process.env.GIT_DEFAULT_HASH;
      process.env.GIT_DEFAULT_HASH = 'sha256';
      try {
        let requests = recordRequests('init');
        render();

        dispatch(commandName('initialize'));

        await waitForCondition(() => requests.count() > 0);
        assert.strictEqual(requests.latest().getParams().defaultObjectFormat, 'sha256');
      } finally {
        if (saved === undefined) delete process.env.GIT_DEFAULT_HASH;
        else process.env.GIT_DEFAULT_HASH = saved;
      }
    });

    it('closes on cancel', async () => {
      let requests = recordRequests('init');
      render();
      dispatch(commandName('initialize'));
      await waitForCondition(() => dialog() !== null, 'the dialog');

      requests.latest().cancel();

      await closed();
      assert.isFalse(initialize.wasCalled);
    });
  });

  describe('the clone dialog', () => {
    it('opens from its command, with no source or destination', async () => {
      let requests = recordRequests('clone');
      render();
      dispatch(commandName('clone'));
      await waitForCondition(() => requests.count() > 0);
      let request = requests.latest();
      assert.strictEqual(request.identifier, 'clone');
      assert.strictEqual(request.getParams().sourceURL ?? '', '');
      assert.strictEqual(request.getParams().destPath ?? '', '');
    });

    it('clones on accept, then closes', async () => {
      let requests = recordRequests('clone');
      render();
      dispatch(commandName('clone'));
      await waitForCondition(() => dialog() !== null, 'the dialog');

      await requests.latest().accept('git@github.com:atom/atom.git', path.join('/home/me/src'));

      let [url, destination] = clone.mostRecentCall.args;
      assert.deepEqual([url, destination], ['git@github.com:atom/atom.git', path.join('/home/me/src')]);
      await closed();
    });

    it('closes on cancel', async () => {
      let requests = recordRequests('clone');
      render();
      dispatch(commandName('clone'));
      await waitForCondition(() => dialog() !== null, 'the dialog');
      requests.latest().cancel();
      await closed();
    });
  });

  describe('the open issue or pull request dialog', () => {
    let workdir: string;
    let repository: Repository;

    beforeEach(async () => {
      workdir = await cloneRepository('multiple-commits');
      repository = await buildRepository(workdir, { pipelineManager });
    });

    it('opens from its command', async () => {
      let requests = recordRequests('issueish');
      render({ repository });
      dispatch(commandName('open-issue-or-pull-request'));
      await waitForCondition(() => requests.count() > 0);
      assert.strictEqual(requests.latest().identifier, 'issueish');
    });

    it('opens the issue or pull request on accept, then closes', async () => {
      let requests = recordRequests('issueish');
      let open = spyOn(atom.workspace, 'open').andCallFake(async () => ({}) as never);
      render({ repository });
      dispatch(commandName('open-issue-or-pull-request'));
      await waitForCondition(() => requests.count() > 0);

      await requests.latest().accept('https://github.com/atom/github/pull/123');

      assert.isTrue(
        calledWith(
          open,
          IssueishDetailItem.buildURI({ host: 'github.com', owner: 'atom', repo: 'github', number: 123, workdir }),
          { searchAllPanes: true }
        )
      );
      await closed();
    });

    it('closes on cancel', async () => {
      let requests = recordRequests('issueish');
      render({ repository });
      dispatch(commandName('open-issue-or-pull-request'));
      await waitForCondition(() => dialog() !== null, 'the dialog');
      requests.latest().cancel();
      await closed();
    });
  });

  describe('the open commit dialog', () => {
    let repository: Repository;

    beforeEach(async () => {
      repository = await buildRepository(await cloneRepository('multiple-commits'), { pipelineManager });
      spyOn(repository, 'getCommit').andCallFake((async (ref: string) => {
        if (ref === 'abcd1234') return 'ok';
        throw new Error('nah');
      }) as never);
    });

    it('opens from its command', async () => {
      let requests = recordRequests('commit');
      render({ repository });
      dispatch(commandName('open-commit'));
      await waitForCondition(() => requests.count() > 0);
      assert.strictEqual(requests.latest().identifier, 'commit');
    });

    it('opens the commit on accept, then closes', async () => {
      let requests = recordRequests('commit');
      let open = spyOn(atom.workspace, 'open').andCallFake(async () => ({}) as never);
      render({ repository });
      dispatch(commandName('open-commit'));
      await waitForCondition(() => requests.count() > 0);

      await requests.latest().accept('abcd1234');

      assert.isTrue(
        calledWith(open, CommitDetailItem.buildURI(repository.getWorkingDirectoryPath()!, 'abcd1234'), {
          searchAllPanes: true
        })
      );
      await closed();
    });

    it('closes on cancel', async () => {
      let requests = recordRequests('commit');
      render({ repository });
      dispatch(commandName('open-commit'));
      await waitForCondition(() => dialog() !== null, 'the dialog');
      requests.latest().cancel();
      await closed();
    });
  });

  describe('the credentials dialog', () => {
    it('opens with the query it is given', async () => {
      let requests = recordRequests('credential');
      render();
      void openCredentialsDialog({ prompt: 'Password plz', includeUsername: true });
      await waitForCondition(() => requests.count() > 0);
      let request = requests.latest();
      assert.strictEqual(request.identifier, 'credential');
      assert.strictEqual(request.getParams().prompt, 'Password plz');
      assert.strictEqual(request.getParams().includeUsername, true);
    });

    it('resolves with the credentials on accept, then closes', async () => {
      let requests = recordRequests('credential');
      render();
      let credentials = openCredentialsDialog({ prompt: 'Speak "friend" and enter', includeUsername: false });
      await waitForCondition(() => requests.count() > 0);

      await requests.latest().accept({ password: 'friend' });

      assert.deepEqual(await credentials, { password: 'friend' });
      await closed();
    });

    it('rejects on cancel, then closes', async () => {
      let requests = recordRequests('credential');
      render();
      let credentials = openCredentialsDialog({ prompt: 'Enter the square root', includeUsername: false });
      await waitForCondition(() => requests.count() > 0);

      await requests.latest().cancel();

      await assert.isRejected(credentials as Promise<unknown>);
      await closed();
    });
  });

  /**
   * GitHub's GraphQL API: answers the create and publish dialogs' viewer
   * query, and the createRepository mutation.
   */
  function fakeGitHub() {
    let respond = (data: unknown) =>
      new Response(JSON.stringify({ data }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    let fetch = spyOn(window, 'fetch').andCallFake((async (_url: string, init: RequestInit) => {
      let { query } = JSON.parse(String(init.body));
      if (/createRepository\(/.test(query)) {
        return respond({
          createRepository: {
            repository: {
              sshUrl: 'ssh@github.com:user0/repo-name.git',
              url: 'https://github.com/user0/repo-name'
            }
          }
        });
      }
      return respond({
        viewer: {
          id: 'user0',
          login: 'me',
          avatarUrl: 'https://avatars.example/me',
          organizations: { pageInfo: { hasNextPage: false, endCursor: null }, edges: [] }
        }
      });
    }) as never);
    let mutation = () =>
      fetch.argsForCall
        .map(([, init]) => ({ body: JSON.parse(String(init.body)), headers: new Headers(init.headers) }))
        .reverse()
        .find(({ body }) => /createRepository\(/.test(body.query))!;
    return { fetch, mutation };
  }

  /** Logs in to github.com, as the create and publish dialogs require. */
  let logIn = () => loginModel.setToken(getEndpoint('github.com').getLoginAccount(), 'good-token');

  describe('the create repository dialog', () => {
    it('opens from its command', async () => {
      let requests = recordRequests('create');
      render();
      dispatch(commandName('create-repository'));
      await waitForCondition(() => requests.count() > 0);
      assert.strictEqual(requests.latest().identifier, 'create');
    });

    it('creates the repository on GitHub and clones it on accept, then closes', async () => {
      await logIn();
      let github = fakeGitHub();
      let requests = recordRequests('create');
      let localPath = temp.path({ prefix: 'rootctrl-' });
      render();
      dispatch(commandName('create-repository'));
      await waitForCondition(() => requests.count() > 0);

      await requests.latest().accept({
        ownerID: 'user0',
        name: 'repo-name',
        visibility: 'PUBLIC',
        localPath,
        protocol: 'https',
        sourceRemoteName: 'home'
      });

      assert.deepEqual(github.mutation().body.variables, {
        input: { name: 'repo-name', ownerId: 'user0', visibility: 'PUBLIC' }
      });
      assert.strictEqual(github.mutation().headers.get('Authorization'), 'Bearer good-token');
      assert.deepEqual(clone.mostRecentCall.args.slice(0, 3), [
        'https://github.com/user0/repo-name',
        localPath,
        'home'
      ]);
      await closed();
    });

    it('closes on cancel', async () => {
      await logIn();
      fakeGitHub();
      let requests = recordRequests('create');
      render();
      dispatch(commandName('create-repository'));
      await waitForCondition(() => dialog() !== null, 'the dialog');
      requests.latest().cancel();
      await closed();
    });
  });

  describe('the publish repository dialog', () => {
    let isOffered = () =>
      atom.commands.findCommands({ target: workspaceElement() }).some((c) => c.name === commandName('publish-repository'));

    it('is not offered for a repository that cannot be published', async () => {
      render();
      await new Promise((resolve) => setTimeout(resolve, 50));
      assert.isFalse(isOffered());
    });

    it('is not offered for a repository that already has a GitHub remote', async () => {
      let repository = await buildRepository(await cloneRepository(), { pipelineManager });
      // (The fixture already has an `origin`, which isn't on GitHub.)
      await repository.addRemote('github', 'git@github.com:atom/github');
      render({ repository });
      await new Promise((resolve) => setTimeout(resolve, 200));
      assert.isFalse(isOffered());
    });

    it('is not offered while the repository data is being fetched', async () => {
      let repository = await buildRepository(await cloneRepository(), { pipelineManager });
      spyOn(repository, 'isPublishable').andReturn(new Promise<boolean>(() => {}));
      render({ repository });
      await new Promise((resolve) => setTimeout(resolve, 200));
      assert.isFalse(isOffered());
    });

    it('is offered for a publishable repository without a GitHub remote', async () => {
      let repository = await buildRepository(await cloneRepository(), { pipelineManager });
      render({ repository });
      await waitForCondition(isOffered, 'the publish command');
    });

    it('opens from its command', async () => {
      let repository = await buildRepository(await cloneRepository(), { pipelineManager });
      let requests = recordRequests('publish');
      render({ repository });
      await waitForCondition(isOffered, 'the publish command');

      dispatch(commandName('publish-repository'));

      await waitForCondition(() => requests.count() > 0);
      assert.strictEqual(requests.latest().identifier, 'publish');
    });

    it('creates the repository on GitHub, adds it as a remote, and pushes on accept, then closes', async () => {
      await logIn();
      let github = fakeGitHub();
      let repository = await buildRepository(await cloneRepository(), { pipelineManager });
      let push = spyOn(repository, 'push').andCallFake(async () => {});
      let requests = recordRequests('publish');
      render({ repository });
      await waitForCondition(isOffered, 'the publish command');
      dispatch(commandName('publish-repository'));
      await waitForCondition(() => requests.count() > 0);

      await requests.latest().accept({
        ownerID: 'user0',
        name: 'repo-name',
        visibility: 'PUBLIC',
        protocol: 'ssh',
        sourceRemoteName: 'home'
      });

      assert.deepEqual(github.mutation().body.variables, {
        input: { name: 'repo-name', ownerId: 'user0', visibility: 'PUBLIC' }
      });
      let remote = (await repository.getRemotes()).withName('home');
      assert.isTrue(remote.isPresent());
      assert.strictEqual(remote.getUrl(), 'ssh@github.com:user0/repo-name.git');
      let [branch, options] = push.mostRecentCall.args;
      assert.strictEqual(branch, 'master');
      assert.isTrue(options.setUpstream);
      assert.strictEqual(options.remote.getName(), 'home');
      await closed();
    });

    it('closes on cancel', async () => {
      await logIn();
      fakeGitHub();
      let repository = await buildRepository(await cloneRepository(), { pipelineManager });
      let requests = recordRequests('publish');
      render({ repository });
      await waitForCondition(isOffered, 'the publish command');
      dispatch(commandName('publish-repository'));
      await waitForCondition(() => dialog() !== null, 'the dialog');
      requests.latest().cancel();
      await closed();
    });
  });

  describe('viewing the changes to the current file', () => {
    for (let stagingStatus of ['unstaged', 'staged'] as const) {
      it(`opens the ${stagingStatus} changes of the active editor's file, at its line`, async () => {
        let workdirPath = await cloneRepository('three-files');
        // A diff item finds its repository in the context pool.
        let workdirContextPool = new WorkdirContextPool({ window, workspace: atom.workspace, pipelineManager });
        let repository = workdirContextPool.add(workdirPath).getRepository();
        await repository.getLoadPromise();
        fs.writeFileSync(path.join(workdirPath, 'a.txt'), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].join('\n'));
        if (stagingStatus === 'staged') await repository.stageFiles(['a.txt']);
        render({ repository, workdirContextPool });
        let editor = (await atom.workspace.open(path.join(workdirPath, 'a.txt'))) as import('atom').TextEditor;
        editor.setCursorBufferPosition([7, 0]);
        let open = spyOn(atom.workspace, 'open').andCallThrough();

        dispatch(commandName(`view-${stagingStatus}-changes-for-current-file`));

        let uri = ChangedFileItem.buildURI('a.txt', fs.realpathSync(workdirPath), stagingStatus);
        await waitForCondition(() => open.argsForCall.some(([u]) => u === uri), 'the diff to open');
        let [, options] = open.argsForCall.find(([u]) => u === uri)!;
        assert.deepEqual(options, { pending: true, activatePane: true, activateItem: true });

        // The diff's cursor lands on the editor's line: row 7 is the line "7".
        let item = atom.workspace.paneForURI(uri)!.itemForURI(uri) as ChangedFileItem;
        let diffEditor = () =>
          (item as unknown as { getEmbeddedTextEditor(): import('atom').TextEditor | null }).getEmbeddedTextEditor();
        await waitForCondition(
          () => {
            let e = diffEditor();
            return !!e && e.lineTextForBufferRow(e.getCursorBufferPosition().row) === '7';
          },
          'the diff cursor on line 8'
        );
      });

      it(`does nothing for an untitled buffer (${stagingStatus})`, async () => {
        let repository = await buildRepository(await cloneRepository('three-files'), { pipelineManager });
        render({ repository });
        await atom.workspace.open();
        let open = spyOn(atom.workspace, 'open').andCallThrough();

        dispatch(commandName(`view-${stagingStatus}-changes-for-current-file`));

        await new Promise((resolve) => setTimeout(resolve, 50));
        assert.isFalse(open.wasCalled);
      });
    }

    describe('for a file outside any repository', () => {
      let projectPath: string;
      let addInfo: jasmine.Spy;
      let view: ReturnType<typeof render>;

      beforeEach(async () => {
        projectPath = fs.realpathSync(temp.mkdirSync('root-controller-'));
        fs.writeFileSync(path.join(projectPath, 'a.txt'), 'some text\n');
        atom.project.setPaths([projectPath]);
        addInfo = spyOn(atom.notifications, 'addInfo').andCallThrough();
        // Stands in for the package's `initialize`, which creates the
        // repository and makes it the active one before resolving.
        initialize.andCallFake(async (dir: string) => {
          let git = await buildRepository(dir, { pipelineManager });
          await git.init();
          view.setRepository(await buildRepository(dir, { pipelineManager }));
        });
        view = render();
        await atom.workspace.open(path.join(projectPath, 'a.txt'));
      });

      /** Shows the notification and clicks its button. */
      let createRepositoryNow = async () => {
        dispatch(commandName('view-unstaged-changes-for-current-file'));
        await waitForCondition(() => addInfo.wasCalled, 'the notification');
        let [message, options] = addInfo.mostRecentCall.args;
        assert.strictEqual(message, "Hmm, there's nothing to compare this file to");
        let button = options.buttons[0];
        assert.strictEqual(button.text, 'Create a repository now');
        return button.onDidClick();
      };

      it('offers to create a repository, then shows the changes once it exists', async () => {
        let requests = recordRequests('init');
        let open = spyOn(atom.workspace, 'open').andCallThrough();
        let clicked = createRepositoryNow();
        await waitForCondition(() => requests.count() > 0, 'the initialize dialog');
        assert.strictEqual(requests.latest().getParams().dirPath, projectPath);

        await requests.latest().accept(projectPath);
        await clicked;

        assert.strictEqual(initialize.mostRecentCall.args[0], projectPath);
        let uri = ChangedFileItem.buildURI('a.txt', projectPath, 'unstaged');
        await waitForCondition(() => open.argsForCall.some(([u]) => u === uri), 'the diff to open');
      });

      it('does not retry if the dialog is cancelled', async () => {
        let requests = recordRequests('init');
        let open = spyOn(atom.workspace, 'open').andCallThrough();
        let clicked = createRepositoryNow();
        await waitForCondition(() => requests.count() > 0, 'the initialize dialog');

        requests.latest().cancel();
        await clicked;

        assert.isFalse(initialize.wasCalled);
        assert.isFalse(open.argsForCall.some(([u]) => String(u).includes('file-patch')));
      });
    });
  });

  it('closes diffs that have no changes left', async () => {
    let workdirPath = await cloneRepository('three-files');
    let workdirContextPool = new WorkdirContextPool({ window, workspace: atom.workspace, pipelineManager });
    let repository = workdirContextPool.add(workdirPath).getRepository();
    await repository.getLoadPromise();
    render({ repository, workdirContextPool });
    // a.txt is unchanged, so its diff is empty.
    let uri = ChangedFileItem.buildURI('a.txt', workdirPath, 'unstaged');
    let item = (await atom.workspace.open(uri)) as ChangedFileItem;
    await waitForCondition(() => item.isEmpty(), 'the empty patch to load');

    dispatch(commandName('close-empty-diff-views'));

    await waitForCondition(() => !atom.workspace.paneForURI(uri), 'the diff to close');
  });

  describe('openers', () => {
    it('opens a commit detail item', async () => {
      let workdir = await cloneRepository('three-files');
      render();
      let item = (await atom.workspace.open(CommitDetailItem.buildURI(workdir, 'abcdef'))) as unknown as { getTitle(): string };
      assert.strictEqual(item.getTitle(), 'Commit: abcdef');
      assert.isTrue(item instanceof CommitDetailItem);
    });

    it('opens an issue or pull request detail item', async () => {
      render();
      let item = (await atom.workspace.open(
        IssueishDetailItem.buildURI({ host: 'github.com', owner: 'owner', repo: 'repo', number: 123, workdir: '/not/real' })
      )) as unknown as { getTitle(): string };
      assert.strictEqual(item.getTitle(), 'owner/repo#123');
      assert.isTrue(item instanceof IssueishDetailItem);
    });

    it('opens a commit preview item', async () => {
      let workdir = await cloneRepository('three-files');
      let repository = await buildRepository(workdir, { pipelineManager });
      render({ repository });
      let item = (await atom.workspace.open(CommitPreviewItem.buildURI(workdir))) as unknown as { getTitle(): string };
      assert.strictEqual(item.getTitle(), 'Staged Changes');
      assert.isTrue(item instanceof CommitPreviewItem);
    });

    it('toggles the commit preview item with a command', async () => {
      let workdir = await cloneRepository('three-files');
      let repository = await buildRepository(workdir, { pipelineManager });
      render({ repository });
      let uri = CommitPreviewItem.buildURI(workdir);
      assert.isUndefined(atom.workspace.paneForURI(uri));

      dispatch(commandName('toggle-commit-preview'));

      await waitForCondition(() => !!atom.workspace.paneForURI(uri), 'the commit preview');
    });
  });

  describe('surfacing', () => {
    let gitTab: { focusAndSelectCommitPreviewButton: jasmine.Spy; focusAndSelectRecentCommit: jasmine.Spy };

    beforeEach(() => {
      gitTab = {
        focusAndSelectCommitPreviewButton: jasmine.createSpy('focusAndSelectCommitPreviewButton'),
        focusAndSelectRecentCommit: jasmine.createSpy('focusAndSelectRecentCommit')
      };
      spyOn(TabTracker.prototype, 'getComponent').andReturn(gitTab);
    });

    it('surfaces from the commit preview to the Git tab’s preview button', async () => {
      let workdir = await cloneRepository('three-files');
      let repository = await buildRepository(workdir, { pipelineManager });
      render({ repository });
      fs.writeFileSync(path.join(workdir, 'a.txt'), 'staged change\n');
      await repository.stageFiles(['a.txt']);
      let item = await atom.workspace.open(CommitPreviewItem.buildURI(workdir));
      let element = (item as unknown as { getElement(): HTMLElement }).getElement();
      await waitForCondition(() => !!element.querySelector('.github-FilePatchView'), 'the preview to render');

      atom.commands.dispatch(element.querySelector('.github-FilePatchView')!, commandName('surface'));

      await waitForCondition(() => gitTab.focusAndSelectCommitPreviewButton.wasCalled);
    });

    it('surfaces from a commit to the Git tab’s recent commits', async () => {
      let workdir = await cloneRepository('multiple-commits');
      // A commit detail item finds its repository in the context pool.
      let workdirContextPool = new WorkdirContextPool({ window, workspace: atom.workspace, pipelineManager });
      let repository = workdirContextPool.add(workdir).getRepository();
      await repository.getLoadPromise();
      render({ repository, workdirContextPool });
      let sha = (await repository.getLastCommit()).getSha();
      let item = await atom.workspace.open(CommitDetailItem.buildURI(workdir, sha!));
      let element = (item as unknown as { getElement(): HTMLElement }).getElement();
      await waitForCondition(() => !!element.querySelector('.github-FilePatchView'), 'the commit to render');

      atom.commands.dispatch(element.querySelector('.github-FilePatchView')!, commandName('surface'));

      await waitForCondition(() => gitTab.focusAndSelectRecentCommit.wasCalled);
    });
  });
});
