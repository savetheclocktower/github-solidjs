import { GitRepository } from 'atom';
import fs from 'fs-extra';
import path from 'path';
import temp from 'temp';

import { AppApi } from '../lib/app';
import GithubPackage from '../lib/github-package';
import { fileExists, getTempDir } from '../lib/helpers';
import CommitDetailItem from '../lib/items/commit-detail-item';
import CommitPreviewItem from '../lib/items/commit-preview-item';
import GitHubLoginModel from '../lib/models/github-login-model';
import Repository from '../lib/models/repository';
import { PACKAGE_NAME } from '../lib/package-config';
import { InMemoryStrategy } from '../lib/shared/keytar-strategy';

import { assert, cloneRepository, useSpecTimeout, waitForCondition } from './helpers';

// Port changes: the package renders into the spec window's own Pulsar
// environment (much of `lib/` reaches the global `atom`), and its state is
// read through the API the mounted `App` hands its delegate. Specifically:
//
// - "construction": the initial (guessed) context is read right after
//   `activate()` mounts the app, before activation finishes.
// - The original stubbed `rerender` to see that a context update re-rendered;
//   these cases watch the switchboard's "finish context change render" event.
// - "does nothing when the workspace is destroyed" stubs `isDestroyed()`
//   (the spec window's environment can't be destroyed).
// - The commit preview/detail stub factories are gone (pane items are no
//   longer stubbed until the package renders); their cases check that
//   `createPaneItem` restores both kinds of item instead.

describe('GithubPackage', () => {
  let githubPackage: GithubPackage | null;
  let configDirPath: string;

  useSpecTimeout(30000);

  beforeEach(() => {
    jasmine.useRealClock();
    spyOn(console, 'warn'); // InMemoryStrategy warns that it's in use.
    githubPackage = null;
    configDirPath = temp.mkdirSync('github-config-');
  });

  afterEach(async () => {
    await githubPackage?.deactivate();
  });

  let configFile = () => path.join(configDirPath, `${PACKAGE_NAME}.cson`);
  let markNotFirstRun = () => fs.writeFile(configFile(), '', { encoding: 'utf8' });

  function buildPackage({ initialPaths }: { initialPaths?: string[] } = {}) {
    githubPackage = new GithubPackage({
      workspace: atom.workspace,
      project: atom.project,
      commands: atom.commands,
      notifications: atom.notifications,
      tooltips: atom.tooltips,
      styles: atom.styles,
      keymaps: atom.keymaps,
      grammars: atom.grammars,
      config: atom.config,
      deserializers: atom.deserializers,
      confirm: atom.confirm.bind(atom),
      getLoadSettings: initialPaths
        ? () => ({ ...atom.getLoadSettings(), initialProjectRoots: initialPaths })
        : atom.getLoadSettings.bind(atom),
      currentWindow: atom.getCurrentWindow(),
      configDirPath,
      loginModel: new GitHubLoginModel(InMemoryStrategy)
    } as never);
    return githubPackage;
  }

  let app = (): AppApi => githubPackage!.getApp()!;
  let contextPool = () => githubPackage!.getContextPool()!;

  /** Activates the package and waits for its first context update. */
  async function activate(state: Record<string, unknown> = {}) {
    githubPackage ??= buildPackage();
    let pending = githubPackage.activate(state);
    let updated = app().getSwitchboard().getFinishActiveContextUpdatePromise();
    await pending;
    await updated;
  }

  /** Runs `chunk`, then waits for the context update it causes. */
  async function contextUpdateAfter(chunk: () => unknown) {
    let updated = app().getSwitchboard().getFinishActiveContextUpdatePromise();
    await chunk();
    await updated;
  }

  let setProjectPaths = (paths: string[]) => atom.project.setPaths(paths);

  function assertUsesContext(workdirPath: string) {
    let context = contextPool().getContext(workdirPath);
    assert.isTrue(context.isPresent());
    assert.strictEqual(githubPackage!.getActiveWorkdir(), workdirPath);
    assert.strictEqual(context.getRepository(), githubPackage!.getActiveRepository());
    assert.strictEqual(context.getResolutionProgress(), githubPackage!.getActiveResolutionProgress());
  }

  describe('construction', () => {
    async function constructWith(projectPaths: string[], initialPaths: string[]) {
      let realProjectPaths = await Promise.all(projectPaths.map((p) => getTempDir({ prefix: p })));
      setProjectPaths(realProjectPaths);
      await markNotFirstRun();
      let pkg = buildPackage({ initialPaths });
      // The app mounts during `activate()`, starting with its guess.
      void pkg.activate({});
      return pkg.getActiveRepository()!;
    }

    function assertAbsentLike(repository: Repository) {
      assert.isTrue(repository.isUndetermined());
      assert.isFalse(repository.showGitTabLoading());
      assert.isTrue(repository.showGitTabInit());
    }

    function assertLoadingLike(repository: Repository) {
      assert.isTrue(repository.isUndetermined());
      assert.isTrue(repository.showGitTabLoading());
      assert.isFalse(repository.showGitTabInit());
    }

    it('with no projects or initial paths begins with an absent-like undetermined context', async () => {
      assertAbsentLike(await constructWith([], []));
    });

    it('with one existing project begins with a loading-like undetermined context', async () => {
      assertLoadingLike(await constructWith(['one'], []));
    });

    it('with several existing projects begins with an absent-like undetermined context', async () => {
      assertAbsentLike(await constructWith(['one', 'two'], []));
    });

    it('with no projects but one initial path begins with a loading-like undetermined context', async () => {
      assertLoadingLike(await constructWith([], ['one']));
    });

    it('with no projects and several initial paths begins with an absent-like undetermined context', async () => {
      assertAbsentLike(await constructWith([], ['one', 'two']));
    });

    it('with one project and initial paths begins with a loading-like undetermined context', async () => {
      assertLoadingLike(await constructWith(['one'], ['two', 'three']));
    });

    it('with several projects and an initial path begins with an absent-like undetermined context', async () => {
      assertAbsentLike(await constructWith(['one', 'two'], ['three']));
    });
  });

  describe('activate()', () => {
    describe('with no projects or state', () => {
      beforeEach(async () => {
        setProjectPaths([]);
        await activate();
      });

      it('uses an undetermined repository context', () => {
        assert.isTrue(githubPackage!.getActiveRepository()!.isUndetermined());
      });
    });

    describe('with only 1 project', () => {
      let workdirPath: string;
      beforeEach(async () => {
        workdirPath = await cloneRepository('three-files');
        setProjectPaths([workdirPath]);
        await activate();
      });

      it("uses the project's context", () => {
        assertUsesContext(workdirPath);
      });
    });

    describe('with only projects', () => {
      let workdirPath1: string, workdirPath2: string, nonRepositoryPath: string;
      beforeEach(async () => {
        [workdirPath1, workdirPath2, nonRepositoryPath] = await Promise.all([
          cloneRepository('three-files'),
          cloneRepository('three-files'),
          getTempDir()
        ]);
        setProjectPaths([workdirPath1, workdirPath2, nonRepositoryPath]);
        await activate();
      });

      it("uses the first project's context", () => {
        assertUsesContext(workdirPath1);
      });

      it('creates contexts from preexisting projects', () => {
        assert.isTrue(contextPool().getContext(workdirPath1).isPresent());
        assert.isTrue(contextPool().getContext(workdirPath2).isPresent());
        assert.isTrue(contextPool().getContext(nonRepositoryPath).isPresent());
      });
    });

    describe('with projects and state', () => {
      let workdirPath2: string;
      beforeEach(async () => {
        let paths = await Promise.all([
          cloneRepository('three-files'),
          cloneRepository('three-files'),
          cloneRepository('three-files')
        ]);
        workdirPath2 = paths[1];
        setProjectPaths(paths);
        await activate({ activeRepositoryPath: workdirPath2 });
      });

      it("uses the serialized state's context", () => {
        assertUsesContext(workdirPath2);
      });
    });

    describe('with 1 project and absent state', () => {
      let workdirPath1: string;
      beforeEach(async () => {
        let workdirPath2;
        [workdirPath1, workdirPath2] = await Promise.all([cloneRepository('three-files'), cloneRepository('three-files')]);
        setProjectPaths([workdirPath1]);
        await activate({ activeRepositoryPath: workdirPath2 });
      });

      it("uses the project's context", () => {
        assertUsesContext(workdirPath1);
      });
    });

    describe('with showOnStartup and no config file', () => {
      beforeEach(async () => {
        await fs.remove(configFile());
        atom.config.set('welcome.showOnStartup', true);
        await activate();
      });

      it('renders with startOpen', () => {
        assert.isTrue(app().getStartOpen());
      });

      it('renders without startRevealed', () => {
        assert.isFalse(app().getStartRevealed());
      });

      it('writes a config', async () => {
        assert.isTrue(await fileExists(configFile()));
      });
    });

    describe('without showOnStartup and no config file', () => {
      beforeEach(async () => {
        await fs.remove(configFile());
        atom.config.set('welcome.showOnStartup', false);
        await activate();
      });

      it('renders with startOpen', () => {
        assert.isTrue(app().getStartOpen());
      });

      it('renders with startRevealed', () => {
        assert.isTrue(app().getStartRevealed());
      });

      it('writes a config', async () => {
        assert.isTrue(await fileExists(configFile()));
      });
    });

    describe("when it's not the first run for new projects", () => {
      beforeEach(async () => {
        await markNotFirstRun();
        await activate();
      });

      it('renders with startOpen', () => {
        assert.isTrue(app().getStartOpen());
      });

      it('renders without startRevealed', () => {
        assert.isFalse(app().getStartRevealed());
      });

      it('has a config', async () => {
        assert.isTrue(await fileExists(configFile()));
      });
    });

    describe("when it's not the first run for existing projects", () => {
      beforeEach(async () => {
        await markNotFirstRun();
        await activate({ newProject: false });
      });

      it('renders without startOpen', () => {
        assert.isFalse(app().getStartOpen());
      });

      it('renders without startRevealed', () => {
        assert.isFalse(app().getStartRevealed());
      });

      it('has a config', async () => {
        assert.isTrue(await fileExists(configFile()));
      });
    });
  });

  describe('scheduleActiveContextUpdate()', () => {
    beforeEach(async () => {
      await markNotFirstRun();
    });

    describe('with no projects', () => {
      beforeEach(async () => {
        setProjectPaths([]);
        await activate();
      });

      it('uses an absent guess repository', () => {
        assert.isTrue(githubPackage!.getActiveRepository()!.isAbsentGuess());
      });
    });

    describe('with existing projects', () => {
      let workdirPath1: string, workdirPath2: string, workdirPath3: string;
      beforeEach(async () => {
        [workdirPath1, workdirPath2, workdirPath3] = await Promise.all([
          cloneRepository('three-files'),
          cloneRepository('three-files'),
          cloneRepository('three-files')
        ]);
        setProjectPaths([workdirPath1, workdirPath2]);
        await activate();
      });

      it("uses the first project's context", () => {
        assertUsesContext(workdirPath1);
      });

      it('has no contexts for projects that are not open', () => {
        assert.isFalse(contextPool().getContext(workdirPath3).isPresent());
      });

      describe('when opening a new project', () => {
        beforeEach(async () => {
          await contextUpdateAfter(() => setProjectPaths([workdirPath1, workdirPath2, workdirPath3]));
        });

        it('creates a new context', () => {
          assert.isTrue(contextPool().getContext(workdirPath3).isPresent());
        });
      });

      describe('when removing a project', () => {
        it("removes the project's context", async () => {
          await contextUpdateAfter(() => setProjectPaths([workdirPath1]));

          assert.isFalse(contextPool().getContext(workdirPath2).isPresent());
          assert.strictEqual(githubPackage!.getActiveWorkdir(), workdirPath1);
        });

        it('does nothing if the context is locked', async () => {
          await app().scheduleActiveContextUpdate({ usePath: workdirPath2, lock: true });

          await contextUpdateAfter(() => setProjectPaths([workdirPath1]));

          assert.isTrue(contextPool().getContext(workdirPath2).isPresent());
          assert.strictEqual(githubPackage!.getActiveWorkdir(), workdirPath2);
        });
      });

      describe('when removing all projects', () => {
        beforeEach(async () => {
          await contextUpdateAfter(() => setProjectPaths([]));
        });

        it("removes the projects' context", () => {
          assert.isFalse(contextPool().getContext(workdirPath1).isPresent());
        });

        it('uses an absent repo', () => {
          assert.isTrue(githubPackage!.getActiveRepository()!.isAbsent());
        });
      });

      describe('when changing the active pane item', () => {
        it('follows the active pane item', async () => {
          let itemPath2 = path.join(workdirPath2, 'b.txt');

          assert.strictEqual(githubPackage!.getActiveWorkdir(), workdirPath1);
          await contextUpdateAfter(() => atom.workspace.open(itemPath2));
          assert.strictEqual(githubPackage!.getActiveWorkdir(), workdirPath2);
        });

        it('uses a context associated with a project root for paths within that root', async () => {
          let workdirPath4 = await getTempDir();
          await fs.mkdir(path.join(workdirPath4, 'subdir'));
          let itemPath4 = path.join(workdirPath4, 'subdir/file.txt');
          await fs.writeFile(itemPath4, 'content\n');

          await contextUpdateAfter(() => setProjectPaths([workdirPath1, workdirPath4]));

          assert.strictEqual(githubPackage!.getActiveWorkdir(), workdirPath1);
          await contextUpdateAfter(() => atom.workspace.open(itemPath4));
          assert.strictEqual(githubPackage!.getActiveWorkdir(), workdirPath4);
        });

        it('uses a context of the containing directory for file item paths not in any root', async () => {
          let workdirPath4 = await getTempDir();
          let itemPath4 = path.join(workdirPath4, 'file.txt');
          await fs.writeFile(itemPath4, 'content\n');

          assert.strictEqual(githubPackage!.getActiveWorkdir(), workdirPath1);
          await contextUpdateAfter(() => atom.workspace.open(itemPath4));
          assert.strictEqual(githubPackage!.getActiveWorkdir(), workdirPath4);
        });

        it('does nothing if the context is locked', async () => {
          let itemPath2 = path.join(workdirPath2, 'c.txt');

          await app().scheduleActiveContextUpdate({ usePath: workdirPath1, lock: true });

          assert.strictEqual(githubPackage!.getActiveWorkdir(), workdirPath1);
          // A locked context ignores the pane item, so no update follows.
          await atom.workspace.open(itemPath2);
          await new Promise((resolve) => setTimeout(resolve, 200));
          assert.strictEqual(githubPackage!.getActiveWorkdir(), workdirPath1);
        });
      });

      describe('with a locked context', () => {
        it('preserves the locked context in the pool', async () => {
          await app().scheduleActiveContextUpdate({ usePath: workdirPath1, lock: true });

          await contextUpdateAfter(() => setProjectPaths([workdirPath2]));

          assert.isTrue(contextPool().getContext(workdirPath1).isPresent());
          assert.isTrue(contextPool().getContext(workdirPath2).isPresent());

          assert.strictEqual(githubPackage!.getActiveWorkdir(), workdirPath1);
        });

        // Port change: the original opened a file in workdir 2 (misnamed
        // `itemPath1b`) after unlocking and expected to stay in workdir 1;
        // an unlocked context follows the active item, so open one there.
        it('may be unlocked', async () => {
          let itemPath1a = path.join(workdirPath1, 'a.txt');
          let itemPath2b = path.join(workdirPath2, 'b.txt');

          await app().scheduleActiveContextUpdate({ usePath: workdirPath2, lock: true });

          await atom.workspace.open(itemPath1a);
          await new Promise((resolve) => setTimeout(resolve, 200));
          assert.strictEqual(githubPackage!.getActiveWorkdir(), workdirPath2);

          await app().scheduleActiveContextUpdate({ usePath: workdirPath1, lock: false });
          assert.strictEqual(githubPackage!.getActiveWorkdir(), workdirPath1);

          await contextUpdateAfter(() => atom.workspace.open(itemPath2b));
          assert.strictEqual(githubPackage!.getActiveWorkdir(), workdirPath2);
        });

        it('triggers a re-render when the context is unchanged', async () => {
          let rendered = jasmine.createSpy('didFinishContextChangeRender');
          let sub = app().getSwitchboard().onDidFinishContextChangeRender(rendered);

          assert.strictEqual(githubPackage!.getActiveWorkdir(), workdirPath1);
          await app().scheduleActiveContextUpdate({ usePath: workdirPath1, lock: true });

          assert.strictEqual(githubPackage!.getActiveWorkdir(), workdirPath1);
          assert.isTrue(rendered.wasCalled);
          rendered.reset();

          await app().scheduleActiveContextUpdate({ usePath: workdirPath1, lock: false });

          assert.strictEqual(githubPackage!.getActiveWorkdir(), workdirPath1);
          assert.isTrue(rendered.wasCalled);
          sub.dispose();
        });
      });

      it('does nothing when the workspace is destroyed', async () => {
        let rendered = jasmine.createSpy('didFinishContextChangeRender');
        let sub = app().getSwitchboard().onDidFinishContextChangeRender(rendered);
        spyOn(atom.workspace, 'isDestroyed').andReturn(true);

        await app().scheduleActiveContextUpdate({ usePath: workdirPath2 });

        assert.isFalse(rendered.wasCalled);
        assert.strictEqual(githubPackage!.getActiveWorkdir(), workdirPath1);
        sub.dispose();
      });
    });

    describe('with non-repository, no-conflict, and in-progress merge-conflict projects', () => {
      let nonRepositoryPath: string, workdirNoConflict: string, workdirMergeConflict: string;
      let remainingMarkerCount = 3;

      beforeEach(async () => {
        workdirMergeConflict = await cloneRepository('merge-conflict');
        workdirNoConflict = await cloneRepository('three-files');
        nonRepositoryPath = await fs.realpath(temp.mkdirSync());
        fs.writeFileSync(path.join(nonRepositoryPath, 'c.txt'), '');
        setProjectPaths([workdirMergeConflict, workdirNoConflict, nonRepositoryPath]);
        await activate();
        let resolutionMergeConflict = contextPool().getContext(workdirMergeConflict).getResolutionProgress();
        resolutionMergeConflict.reportMarkerCount('modified-on-both-ours.txt', remainingMarkerCount);
      });

      describe('when selecting an in-progress merge-conflict project', () => {
        let resolutionMergeConflict: ReturnType<GithubPackage['getActiveResolutionProgress']>;
        beforeEach(async () => {
          await app().scheduleActiveContextUpdate({ usePath: workdirMergeConflict });
          resolutionMergeConflict = contextPool().getContext(workdirMergeConflict).getResolutionProgress();
        });

        it("uses the project's resolution progress", () => {
          assert.strictEqual(githubPackage!.getActiveResolutionProgress(), resolutionMergeConflict);
        });

        it('has active resolution progress', () => {
          assert.isFalse(githubPackage!.getActiveResolutionProgress()!.isEmpty());
        });

        it('has the correct number of remaining markers', () => {
          assert.strictEqual(
            githubPackage!.getActiveResolutionProgress()!.getRemaining('modified-on-both-ours.txt'),
            remainingMarkerCount
          );
        });
      });

      describe('when opening a no-conflict repository project', () => {
        let resolutionNoConflict: ReturnType<GithubPackage['getActiveResolutionProgress']>;
        beforeEach(async () => {
          await app().scheduleActiveContextUpdate({ usePath: workdirNoConflict });
          resolutionNoConflict = contextPool().getContext(workdirNoConflict).getResolutionProgress();
        });

        it("uses the project's resolution progress", () => {
          assert.strictEqual(githubPackage!.getActiveResolutionProgress(), resolutionNoConflict);
        });

        it('has no active resolution progress', () => {
          assert.isTrue(githubPackage!.getActiveResolutionProgress()!.isEmpty());
        });
      });

      describe('when opening a non-repository project', () => {
        beforeEach(async () => {
          await app().scheduleActiveContextUpdate({ usePath: nonRepositoryPath });
        });

        it('has no active resolution progress', () => {
          assert.isTrue(githubPackage!.getActiveResolutionProgress()!.isEmpty());
        });
      });
    });

    describe('with projects and absent state', () => {
      let workdirPath1: string;
      beforeEach(async () => {
        let workdirPath2, workdirPath3;
        [workdirPath1, workdirPath2, workdirPath3] = await Promise.all([
          cloneRepository('three-files'),
          cloneRepository('three-files'),
          cloneRepository('three-files')
        ]);
        setProjectPaths([workdirPath1, workdirPath2]);
        await activate();

        await app().scheduleActiveContextUpdate({ usePath: workdirPath3 });
      });

      it("uses the first project's context", () => {
        assertUsesContext(workdirPath1);
      });
    });

    describe('with 1 project and state', () => {
      let workdirPath1: string;
      beforeEach(async () => {
        let workdirPath2;
        [workdirPath1, workdirPath2] = await Promise.all([cloneRepository('three-files'), cloneRepository('three-files')]);
        setProjectPaths([workdirPath1]);
        await activate();

        await app().scheduleActiveContextUpdate({ usePath: workdirPath2 });
      });

      it("uses the project's context", () => {
        assertUsesContext(workdirPath1);
      });
    });

    describe('with projects and state', () => {
      let workdirPath2: string;
      beforeEach(async () => {
        let workdirPath1;
        [workdirPath1, workdirPath2] = await Promise.all([cloneRepository('three-files'), cloneRepository('three-files')]);
        setProjectPaths([workdirPath1, workdirPath2]);
        await activate();

        await app().scheduleActiveContextUpdate({ usePath: workdirPath2 });
      });

      it("uses the state's context", () => {
        assert.strictEqual(githubPackage!.getActiveWorkdir(), workdirPath2);
      });
    });

    describe('with a non-repository project', () => {
      let nonRepositoryPath: string;
      beforeEach(async () => {
        nonRepositoryPath = await getTempDir();
        setProjectPaths([nonRepositoryPath]);
        await activate();

        await app().scheduleActiveContextUpdate();
        await githubPackage!.getActiveRepository()!.getLoadPromise();
      });

      it('creates a context for the project', () => {
        assert.isTrue(contextPool().getContext(nonRepositoryPath).isPresent());
      });

      it('is not cached', async () => {
        assert.isNull(await app().getWorkdirCache().find(nonRepositoryPath));
      });

      it('uses an empty repository', () => {
        assert.isTrue(githubPackage!.getActiveRepository()!.isEmpty());
      });

      it('does not use an absent repository', () => {
        assert.isFalse(githubPackage!.getActiveRepository()!.isAbsent());
      });
    });

    describe("with a repository project's subdirectory", () => {
      let workdirPath: string;
      beforeEach(async () => {
        workdirPath = await cloneRepository('three-files');
        setProjectPaths([path.join(workdirPath, 'subdir-1')]);
        await activate();

        await app().scheduleActiveContextUpdate();
      });

      it("uses the repository's project context", () => {
        assert.strictEqual(githubPackage!.getActiveWorkdir(), workdirPath);
      });
    });

    describe('with a repository project', () => {
      let workdirPath: string;
      beforeEach(async () => {
        workdirPath = await cloneRepository('three-files');
        setProjectPaths([workdirPath]);
        await activate();

        await app().scheduleActiveContextUpdate();
      });

      it('creates a context for the project', () => {
        assert.isTrue(contextPool().getContext(workdirPath).isPresent());
      });

      describe('when the repository is destroyed', () => {
        beforeEach(() => {
          contextPool().getContext(workdirPath).getRepository().destroy();
        });

        it('uses an absent repository', () => {
          assert.isTrue(githubPackage!.getActiveRepository()!.isAbsent());
        });
      });
    });

    describe('with a symlinked repository project', () => {
      beforeEach(async () => {
        let workdirPath = await cloneRepository('three-files');
        let symlinkPath = (await fs.realpath(temp.mkdirSync())) + '-symlink';
        fs.symlinkSync(workdirPath, symlinkPath);
        setProjectPaths([symlinkPath]);
        await activate();

        await app().scheduleActiveContextUpdate();
      });

      it('uses a repository', async () => {
        await waitForCondition(() => githubPackage!.getActiveRepository(), 'a repository');
      });
    });
  });

  describe('initialize()', () => {
    describe('with a non-repository project', () => {
      let nonRepositoryPath: string;
      beforeEach(async () => {
        await markNotFirstRun();
        nonRepositoryPath = await getTempDir();
        setProjectPaths([nonRepositoryPath]);

        await activate();
        await githubPackage!.getActiveRepository()!.getLoadPromise();

        await app().initialize(nonRepositoryPath);
      });

      it('creates a repository for the project', () => {
        assert.isTrue(githubPackage!.getActiveRepository()!.isPresent());
      });

      it('uses the newly created repository for the project', () => {
        assert.strictEqual(githubPackage!.getActiveRepository(), contextPool().getContext(nonRepositoryPath).getRepository());
      });
    });
  });

  describe('clone()', () => {
    beforeEach(async () => {
      await markNotFirstRun();
    });

    describe('with an existing project', () => {
      let existingPath: string, sourcePath: string;

      beforeEach(async () => {
        sourcePath = await cloneRepository();
        existingPath = await getTempDir();
        setProjectPaths([existingPath]);

        await activate();
        await githubPackage!.getActiveRepository()!.getLoadPromise();

        await app().clone(sourcePath, existingPath);
      });

      it('clones into the existing project', async () => {
        assert.strictEqual(await app().getWorkdirCache().find(existingPath), existingPath);
      });
    });

    describe('with no projects', () => {
      let newPath: string, sourcePath: string, originalRepo: Repository;

      beforeEach(async () => {
        sourcePath = await cloneRepository();
        newPath = await getTempDir();
        setProjectPaths([]);

        await activate();
        originalRepo = githubPackage!.getActiveRepository()!;
        await originalRepo.getLoadPromise();

        await contextUpdateAfter(() => app().clone(sourcePath, newPath));
      });

      it('creates a new project', () => {
        assert.deepEqual(atom.project.getPaths(), [newPath]);
      });

      it('clones into a new project', () => {
        assert.notStrictEqual(githubPackage!.getActiveRepository(), originalRepo);
      });
    });
  });

  describe('createPaneItem()', () => {
    beforeEach(() => {
      buildPackage();
    });

    it('restores a commit preview item', () => {
      let uri = CommitPreviewItem.buildURI('/home');
      let item = githubPackage!.createPaneItem({ uri })!;
      assert.isTrue(item instanceof CommitPreviewItem);
      assert.strictEqual(item.getTitle(), 'Staged Changes');
      assert.strictEqual(item.getURI(), uri);
    });

    it('restores a commit detail item', () => {
      let uri = CommitDetailItem.buildURI('/home', '1234');
      let item = githubPackage!.createPaneItem({ uri })!;
      assert.isTrue(item instanceof CommitDetailItem);
      assert.strictEqual(item.getTitle(), 'Commit: 1234');
      assert.strictEqual(item.getURI(), uri);
    });
  });

  describe('with repository projects', () => {
    let workdirPath1: string, workdirPath2: string;
    let atomGitRepository1: GitRepository, atomGitRepository2: GitRepository;
    let repository1: Repository, repository2: Repository;

    beforeEach(async () => {
      [workdirPath1, workdirPath2] = await Promise.all([cloneRepository('three-files'), cloneRepository('three-files')]);
      fs.writeFileSync(path.join(workdirPath1, 'c.txt'), 'ch-ch-ch-changes', 'utf8');
      fs.writeFileSync(path.join(workdirPath2, 'c.txt'), 'ch-ch-ch-changes', 'utf8');

      await markNotFirstRun();
      setProjectPaths([workdirPath1, workdirPath2]);
      await activate();

      await waitForCondition(
        () =>
          contextPool().getContext(workdirPath1).getChangeObserver()?.isStarted() &&
          contextPool().getContext(workdirPath2).getChangeObserver()?.isStarted(),
        'the file watchers to start',
        15000
      );

      [atomGitRepository1, atomGitRepository2] = atom.project.getRepositories() as GitRepository[];
      spyOn(atomGitRepository1, 'refreshStatus');
      spyOn(atomGitRepository2, 'refreshStatus');

      repository1 = contextPool().getContext(workdirPath1).getRepository();
      repository2 = contextPool().getContext(workdirPath2).getRepository();
      spyOn(repository1, 'observeFilesystemChange');
      spyOn(repository2, 'observeFilesystemChange');
    });

    // On Linux the package uses `WorkspaceChangeObserver`, which watches only
    // `.git/` and so never sees these writes to the working tree. The original
    // skipped these on Linux too. (Commits, below, are seen everywhere.)
    const describeUnlessLinux = process.platform === 'linux' ? xdescribe : describe;

    describeUnlessLinux('when a file change is made outside Atom in workspace 1', () => {
      beforeEach(() => {
        fs.writeFileSync(path.join(workdirPath1, 'a.txt'), 'some changes', 'utf8');
      });

      it('refreshes the corresponding repository', async () => {
        await waitForCondition(() => (repository1.observeFilesystemChange as jasmine.Spy).wasCalled, 'a refresh');
      });

      it('refreshes the corresponding Atom GitRepository', async () => {
        await waitForCondition(() => (atomGitRepository1.refreshStatus as jasmine.Spy).wasCalled, 'a refresh');
      });
    });

    describeUnlessLinux('when a file change is made outside Atom in workspace 2', () => {
      beforeEach(() => {
        fs.writeFileSync(path.join(workdirPath2, 'b.txt'), 'other changes', 'utf8');
      });

      it('refreshes the corresponding repository', async () => {
        await waitForCondition(() => (repository2.observeFilesystemChange as jasmine.Spy).wasCalled, 'a refresh');
      });

      it('refreshes the corresponding Atom GitRepository', async () => {
        await waitForCondition(() => (atomGitRepository2.refreshStatus as jasmine.Spy).wasCalled, 'a refresh');
      });
    });

    describe('when a commit is made outside Atom in workspace 1', () => {
      beforeEach(async () => {
        await repository1.git.exec(['commit', '-am', 'commit in repository1']);
      });

      it('refreshes the corresponding repository', async () => {
        await waitForCondition(() => (repository1.observeFilesystemChange as jasmine.Spy).wasCalled, 'a refresh');
      });

      it('refreshes the corresponding Atom GitRepository', async () => {
        await waitForCondition(() => (atomGitRepository1.refreshStatus as jasmine.Spy).wasCalled, 'a refresh');
      });
    });

    describe('when a commit is made outside Atom in workspace 2', () => {
      beforeEach(async () => {
        await repository2.git.exec(['commit', '-am', 'commit in repository2']);
      });

      it('refreshes the corresponding repository', async () => {
        await waitForCondition(() => (repository2.observeFilesystemChange as jasmine.Spy).wasCalled, 'a refresh');
      });

      it('refreshes the corresponding Atom GitRepository', async () => {
        await waitForCondition(() => (atomGitRepository2.refreshStatus as jasmine.Spy).wasCalled, 'a refresh');
      });
    });
  });
});
