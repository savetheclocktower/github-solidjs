import temp from 'temp';
import { Disposable } from 'event-kit';

import WorkdirContext from '../../lib/models/workdir-context';
import WorkdirContextPool, {
  DidChangeContextsEvent
} from '../../lib/models/workdir-context-pool';
import { assert, cloneRepository } from '../helpers';

describe('WorkdirContextPool', () => {
  let pool: WorkdirContextPool;

  beforeEach(() => {
    jasmine.useRealClock();
    spyOn(window, 'addEventListener').andCallThrough();
    spyOn(window, 'removeEventListener').andCallThrough();
    spyOn(atom.workspace, 'observeTextEditors').andCallFake(
      () => new Disposable()
    );

    pool = new WorkdirContextPool({
      window,
      workspace: atom.workspace
    });
  });

  afterEach(() => {
    pool.clear();
  });

  describe('add', () => {
    let workingDirectory: string;

    beforeEach(async () => {
      workingDirectory = await cloneRepository('three-files');
    });

    it('adds a WorkdirContext for a new working directory', () => {
      assert.equal(pool.size(), 0);
      assert.isFalse(pool.getContext(workingDirectory).isPresent());

      pool.add(workingDirectory);

      assert.equal(pool.size(), 1);
      assert.isTrue(pool.getContext(workingDirectory).isPresent());
    });

    it('is a no-op if the working directory already has a context', () => {
      pool.add(workingDirectory);
      assert.equal(pool.size(), 1);

      const context = pool.getContext(workingDirectory);
      assert.isTrue(context.isPresent());

      pool.add(workingDirectory);
      assert.equal(pool.size(), 1);
    });

    it('begins but does not await the asynchronous initialization process', async () => {
      pool.add(workingDirectory);
      const context = pool.getContext(workingDirectory);
      assert.isTrue(context.getRepository().isLoading());
      assert.isTrue(context.getResolutionProgress().isEmpty());
      assert.isFalse(context.getChangeObserver().isStarted());

      await context.getRepositoryStatePromise('Present');
      assert.isTrue(context.getRepository().isPresent());
    });
  });

  describe('replace', () => {
    it('adds a WorkdirContext if one is absent', () => {
      const directory = temp.mkdirSync();

      assert.equal(pool.size(), 0);
      assert.isFalse(pool.getContext(directory).isPresent());

      pool.replace(directory);

      assert.equal(pool.size(), 1);
      assert.isTrue(pool.getContext(directory).isPresent());
    });

    it('removes an existing WorkdirContext if one is present', async () => {
      const directory = await cloneRepository('three-files');

      pool.add(directory);
      assert.equal(pool.size(), 1);
      const context = pool.getContext(directory);
      assert.isTrue(context.isPresent());
      const original = context.getRepository();

      pool.replace(directory);
      assert.equal(pool.size(), 1);
      assert.isTrue(pool.getContext(directory).isPresent());
      const replaced = pool.getContext(directory).getRepository();

      assert.notStrictEqual(original, replaced);
    });
  });

  describe('remove', () => {
    let existingDirectory: string;
    let existingContext: WorkdirContext;

    beforeEach(async () => {
      existingDirectory = await cloneRepository('three-files');
      pool.add(existingDirectory);

      existingContext = pool.getContext(existingDirectory);
    });

    it('removes a WorkdirContext for an existing working directory', () => {
      assert.equal(pool.size(), 1);
      pool.remove(existingDirectory);
      assert.isFalse(pool.getContext(existingDirectory).isPresent());
      assert.equal(pool.size(), 0);
    });

    it('is a no-op if the working directory is not present', () => {
      assert.equal(pool.size(), 1);
      pool.remove('/nope');
      assert.equal(pool.size(), 1);
    });

    it('begins but does not await the termination process', () => {
      const repo = existingContext.getRepository();
      spyOn(repo, 'destroy').andCallThrough();

      assert.isFalse(existingContext.isDestroyed());
      pool.remove(existingDirectory);
      assert.isTrue(existingContext.isDestroyed());
      assert.isTrue((repo.destroy as jasmine.Spy).wasCalled);
    });
  });

  describe('set', () => {
    let dir0: string, dir1: string, dir2: string;

    beforeEach(async () => {
      [dir0, dir1, dir2] = await Promise.all([
        cloneRepository('three-files'),
        cloneRepository('three-files'),
        cloneRepository('three-files')
      ]);

      pool.add(dir0);
      pool.add(dir1);
    });

    it('adds new directories, removes missing ones, and maintains kept ones', () => {
      const context0 = pool.getContext(dir0);
      const context1 = pool.getContext(dir1);

      pool.set(new Set([dir1, dir2]));

      assert.equal(pool.size(), 2);

      assert.isFalse(pool.getContext(dir0).isPresent());
      assert.isTrue(pool.getContext(dir1).isPresent());
      assert.isTrue(pool.getContext(dir2).isPresent());

      assert.isTrue(context0.isDestroyed());
      assert.isFalse(context1.isDestroyed());
    });
  });

  describe('getContext', () => {
    let dir: string;

    beforeEach(async () => {
      dir = await cloneRepository('three-files');
      pool.add(dir);
    });

    it('returns a context by directory', () => {
      const context = pool.getContext(dir);
      assert.isTrue(context.isPresent());

      const repo = context.getRepository();
      assert.strictEqual(dir, repo.getWorkingDirectoryPath());
    });

    it('returns a null context when missing', () => {
      const context = pool.getContext('/nope');
      assert.isFalse(context.isPresent());
    });
  });

  describe('getMatchingContext', () => {
    let dirs: string[];

    beforeEach(async () => {
      dirs = await Promise.all([1, 2, 3].map(() => cloneRepository()));
    });

    async function addRepoRemote(
      context: WorkdirContext,
      name: string,
      url: string
    ) {
      const repo = context.getRepository();
      await repo.getLoadPromise();
      await repo.addRemote(name, url);
    }

    it('returns a single resident context that has a repository with a matching remote', async () => {
      const matchingContext = pool.add(dirs[0]);
      await addRepoRemote(
        matchingContext,
        'upstream',
        'git@github.com:atom/github.git'
      );

      const nonMatchingContext0 = pool.add(dirs[1]);
      await addRepoRemote(
        nonMatchingContext0,
        'up',
        'git@github.com:atom/atom.git'
      );

      pool.add(dirs[2]);

      assert.strictEqual(
        await pool.getMatchingContext('github.com', 'atom', 'github'),
        matchingContext
      );
    });

    it('returns a null context when no contexts have suitable repositories', async () => {
      const context0 = pool.add(dirs[0]);
      await addRepoRemote(context0, 'upstream', 'git@github.com:atom/atom.git');

      pool.add(dirs[1]);

      const match = await pool.getMatchingContext('github.com', 'atom', 'github');
      assert.isFalse(match.isPresent());
    });

    it('returns a null context when more than one context has a suitable repository', async () => {
      const context0 = pool.add(dirs[0]);
      await addRepoRemote(context0, 'upstream', 'git@github.com:atom/github.git');

      const context1 = pool.add(dirs[1]);
      await addRepoRemote(context1, 'upstream', 'git@github.com:atom/github.git');

      pool.add(dirs[2]);

      const match = await pool.getMatchingContext('github.com', 'atom', 'github');
      assert.isFalse(match.isPresent());
    });
  });

  describe('clear', () => {
    it('removes all resident contexts', async () => {
      const [dir0, dir1, dir2] = await Promise.all([
        cloneRepository('three-files'),
        cloneRepository('three-files'),
        cloneRepository('three-files')
      ]);

      pool.add(dir0);
      pool.add(dir1);
      pool.add(dir2);

      assert.equal(pool.size(), 3);

      pool.clear();

      assert.equal(pool.size(), 0);
      assert.isFalse(pool.getContext(dir0).isPresent());
      assert.isFalse(pool.getContext(dir1).isPresent());
      assert.isFalse(pool.getContext(dir2).isPresent());
    });
  });

  describe('emitter', () => {
    describe('did-change-contexts', () => {
      let dir0: string, dir1: string, dir2: string;
      let emitterSpy: jasmine.Spy;

      function eventAt(index: number): DidChangeContextsEvent {
        return emitterSpy.argsForCall[index][0];
      }

      beforeEach(async () => {
        [dir0, dir1, dir2] = await Promise.all([
          cloneRepository('three-files'),
          cloneRepository('three-files'),
          cloneRepository('three-files')
        ]);

        pool.add(dir0);

        emitterSpy = jasmine.createSpy('did-change-contexts');

        pool.onDidChangePoolContexts(emitterSpy);
      });

      it('emits only once for set', () => {
        pool.set(new Set([dir1, dir2]));
        assert.equal(emitterSpy.callCount, 1);
        assert.deepEqual(eventAt(0), {
          added: new Set([dir1, dir2]),
          removed: new Set([dir0])
        });
      });

      it('does not emit for set when no changes are made', () => {
        pool.set(new Set([dir0]));
        assert.isFalse(emitterSpy.wasCalled);
      });

      it('emits only once for clear', () => {
        pool.clear();
        assert.equal(emitterSpy.callCount, 1);
        assert.deepEqual(eventAt(0), { removed: new Set([dir0]) });
      });

      it('does not emit for clear when no changes are made', () => {
        pool.clear();
        emitterSpy.reset();
        pool.clear(); // Should not emit
        assert.isFalse(emitterSpy.wasCalled);
      });

      it('emits only once for replace', () => {
        pool.replace(dir0);
        assert.equal(emitterSpy.callCount, 1);
        assert.deepEqual(eventAt(0), { altered: new Set([dir0]) });
      });

      it('emits for every new add', () => {
        pool.remove(dir0);
        emitterSpy.reset();
        pool.add(dir0);
        pool.add(dir1);
        pool.add(dir2);
        assert.equal(emitterSpy.callCount, 3);
        assert.deepEqual(eventAt(0), { added: new Set([dir0]) });
        assert.deepEqual(eventAt(1), { added: new Set([dir1]) });
        assert.deepEqual(eventAt(2), { added: new Set([dir2]) });
      });

      it('does not emit for add when a context already exists', () => {
        pool.add(dir0);
        assert.isFalse(emitterSpy.wasCalled);
      });

      it('emits for every remove', () => {
        pool.add(dir1);
        pool.add(dir2);
        emitterSpy.reset();
        pool.remove(dir0);
        pool.remove(dir1);
        pool.remove(dir2);
        assert.equal(emitterSpy.callCount, 3);
        assert.deepEqual(eventAt(0), { removed: new Set([dir0]) });
        assert.deepEqual(eventAt(1), { removed: new Set([dir1]) });
        assert.deepEqual(eventAt(2), { removed: new Set([dir2]) });
      });

      it('does not emit for remove when a context did not exist', () => {
        pool.remove(dir1);
        assert.isFalse(emitterSpy.wasCalled);
      });
    });
  });

  describe('cross-instance cache invalidation', () => {
    it('invalidates a config cache key in different instances when a global setting is changed', async () => {
      const base = String(Date.now());
      const value0 = `${base}-0`;
      const value1 = `${base}-1`;

      const repo0 = pool
        .add(await cloneRepository('three-files'))
        .getRepository();
      const repo1 = pool
        .add(await cloneRepository('three-files'))
        .getRepository();
      const repo2 = pool.add(temp.mkdirSync()).getRepository();

      await Promise.all(
        [repo0, repo1, repo2].map((repo) => repo.getLoadPromise())
      );

      const before = await Promise.all(
        [repo0, repo1, repo2].map((repo) => repo.getConfig('atomGithub.test'))
      );

      assert.isFalse(before.includes(value0));

      await repo2.setConfig('atomGithub.test', value0, { global: true });

      const after = await Promise.all(
        [repo0, repo1, repo2].map((repo) => repo.getConfig('atomGithub.test'))
      );

      assert.deepEqual(after, [value0, value0, value0]);

      await repo0.setConfig('atomGithub.test', value1, { global: true });

      const final = await Promise.all(
        [repo0, repo1, repo2].map((repo) => repo.getConfig('atomGithub.test'))
      );

      assert.deepEqual(final, [value1, value1, value1]);
    });
  });
});
