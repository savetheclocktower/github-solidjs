'use strict';

var index = require('../index.js');
var path = require('path');
var http = require('http');
var os = require('os');
var lib_models_discardHistory = require('../discard-history.js');
var dugite = require('dugite');
var lib_models_repositoryStates_state = require('../composite-git-strategy.js');
var lib_gitWorker = require('../lib/git-worker.js');
var lib_models_author = require('../lib/models/author.js');
var spec_helpers = require('./helpers.js');
var lib_helpers = require('../helpers.js');
require('../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('../lib/models/discard-history-stores.js');
require('../lib/async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('../event-kit.js');
require('what-the-diff');
require('../lib/git-prompt-server.js');
require('net');
require('atom');
require('events');
require('../lib/items/changed-file-item.js');
require('../lib/atom/uri-pattern.js');
require('url');
require('../lib/package-config.js');
require('../package-json.js');
require('../lib/items/file-patch-pane-item.js');
require('../lib/atom/base-pane-item.js');
require('../lib/git-temp-dir.js');
require('../lib/models/command-config.js');
require('crypto');
require('../lib/models/patch/file.js');
require('../lib/models/branch-set.js');
require('../lib/models/branch.js');
require('../lib/models/commit.js');
require('../lib/models/patch/builder.js');
require('../console.js');
require('../lib/models/patch/file-patch.js');
require('../lib/models/patch/patch.js');
require('../lib/models/patch/hunk.js');
require('../lib/models/patch/region.js');
require('../lib/models/patch/multi-file-patch.js');
require('../lib/models/patch/patch-buffer.js');
require('../lib/models/operation-states.js');
require('../lib/models/remote-set.js');
require('../lib/models/remote.js');
require('../lib/models/endpoint.js');
require('../lib/models/repository-states/cache/keys.js');
require('../lib/views/git-timings-view.js');
require('../web.js');
require('../solid.js');
require('../lib/atom/octicon.js');
require('../index2.js');
require('../lib/solid-setup.js');
require('../dedent.js');
require('electron');
require('../lib/get-repo-pipeline-manager.js');
require('../lib/action-pipeline.js');
require('../lib/models/file-system-change-observer.js');
require('../lib/models/event-logger.js');
require('../lib/models/repository.js');
require('../index4.js');
require('../lib/models/repository-states/absent.js');
require('../lib/models/repository-states/absent-guess.js');
require('../lib/models/repository-states/loading.js');
require('../lib/models/repository-states/loading-guess.js');
require('../lib/models/repository-states/cloning.js');
require('../lib/models/repository-states/destroyed.js');
require('../lib/models/repository-states/empty.js');
require('../lib/models/repository-states/initializing.js');
require('../lib/models/repository-states/present.js');
require('../lib/models/workspace-change-observer.js');
require('../lib/models/repository-states/too-large.js');
require('../lib/models/repository-states/untrusted-config.js');
require('../lib/models/repository-states/untrusted.js');
require('../lib/models/repository-states/untrusted-owner.js');
require('./utils.js');

// @ts-nocheck
/**
 * KU Thoughts: The GitShellOutStrategy methods are tested in Repository tests for the most part
 *  For now, in order to minimize duplication, I'll limit test coverage here to methods that produce
 *  output that we rely on, to serve as documentation
 */
[[lib_models_repositoryStates_state.GitShellOutStrategy]].forEach(function (strategies) {
  const createTestStrategy = (...args) => {
    return lib_models_repositoryStates_state.CompositeGitStrategy.create(...args);
  };
  describe(`Git commands for CompositeGitStrategy made of [${strategies.map(s => s.name).join(', ')}]`, () => {
    // Identity variables in the environment Pulsar was launched from would
    // override the repo-local user.name/user.email these specs set.
    const identityKeys = ['GIT_AUTHOR_NAME', 'GIT_AUTHOR_EMAIL', 'GIT_COMMITTER_NAME', 'GIT_COMMITTER_EMAIL'];
    let savedIdentity;
    beforeEach(() => {
      savedIdentity = {};
      for (const key of identityKeys) {
        savedIdentity[key] = process.env[key];
        delete process.env[key];
      }
    });
    afterEach(() => {
      for (const key of identityKeys) {
        if (savedIdentity[key] === undefined) {
          delete process.env[key];
        } else {
          process.env[key] = savedIdentity[key];
        }
      }
    });
    describe('exec', () => {
      let git;
      beforeEach(async () => {
        const workingDir = await spec_helpers.cloneRepository();
        git = createTestStrategy(workingDir);
      });
      describe('when the git worker is unavailable', () => {
        beforeEach(() => {
          spyOn(lib_gitWorker.getInstance(), 'isAvailable').andReturn(false);
        });
        it('kills the git process when cancel is triggered by the prompt server', async () => {
          const promptStub = jasmine.createSpy().andCallFake(() => Promise.reject(new Error()));
          git.setPromptCallback(promptStub);
          const stdin = spec_helpers.dedentJs`
            protocol=https
            host=noway.com
            username=me

          `;
          await git.exec(['credential', 'fill'], {
            useGitPromptServer: true,
            stdin
          });
          spec_helpers.assert.isTrue(promptStub.wasCalled);
        });
      });
      it('rejects if the process fails to spawn for an unexpected reason', async () => {
        spyOn(git, 'executeGitCommand').andReturn({
          promise: Promise.reject(new Error('wat'))
        });
        await spec_helpers.assert.isRejected(git.exec(['version']), /wat/);
      });
      it('rejects if the process cannot be started at all', async () => {
        spyOn(git, 'executeGitCommand').andCallFake(() => {
          throw new Error('No working directory');
        });
        await spec_helpers.assert.isRejected(git.exec(['version']), /No working directory/);
      });
      it('rejects if beforeRun fails', async () => {
        const beforeRun = () => Promise.reject(new Error('beforeRun failed'));
        await spec_helpers.assert.isRejected(git.exec(['version'], {
          beforeRun
        }), /beforeRun failed/);
      });
      it('runs later write operations after a write operation fails to start', async () => {
        const beforeRun = () => Promise.reject(new Error('beforeRun failed'));
        await spec_helpers.assert.isRejected(git.exec(['commit', '--allow-empty', '-m', 'never'], {
          beforeRun,
          writeOperation: true
        }), /beforeRun failed/);
        await git.exec(['commit', '--allow-empty', '-m', 'after'], {
          writeOperation: true
        });
        spec_helpers.assert.strictEqual((await git.getHeadCommit()).messageSubject, 'after');
      });
    });
    // https://github.com/atom/github/issues/1051
    // https://github.com/atom/github/issues/898
    it('passes all environment variables to spawned git process', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('three-files');
      const git = createTestStrategy(workingDirPath);
      const hookContent = spec_helpers.dedentJs`
        #!/bin/sh

        if [ "$ALLOWCOMMIT" != "true" ]
        then
          echo "cannot commit. set \\$ALLOWCOMMIT to 'true'"
          exit 1
        fi
      `;
      const hookPath = path.join(workingDirPath, '.git', 'hooks', 'pre-commit');
      await index.fs.writeFile(hookPath, hookContent, {
        encoding: 'utf8'
      });
      index.fs.chmodSync(hookPath, 0o755);
      delete process.env.ALLOWCOMMIT;
      await spec_helpers.assert.isRejected(git.exec(['commit', '--allow-empty', '-m', 'commit yo']), /ALLOWCOMMIT/);
      process.env.ALLOWCOMMIT = 'true';
      await git.exec(['commit', '--allow-empty', '-m', 'commit for real']);
    });
    describe('init', () => {
      it('creates a repository with the requested hash algorithm', async () => {
        const workingDirPath = await lib_helpers.getTempDir();
        const git = createTestStrategy(workingDirPath);
        await git.init({
          objectFormat: 'sha256'
        });
        spec_helpers.assert.strictEqual(await git.exec(['rev-parse', '--show-object-format']), 'sha256\n');
      });
      it("passes no hash algorithm when none is requested, leaving it to git's default", async () => {
        const workingDirPath = await lib_helpers.getTempDir();
        const git = createTestStrategy(workingDirPath);
        const execSpy = spyOn(git, 'exec').andCallThrough();
        await git.init();
        // `exec` may prepend `-c` settings, so check only the command itself.
        const args = execSpy.calls[0].args[0];
        spec_helpers.assert.deepEqual(args.slice(-2), ['init', workingDirPath]);
        spec_helpers.assert.isFalse(args.some(arg => arg.startsWith('--object-format')));
      });
    });
    describe('getCommandConfig', () => {
      it('returns nothing for a repository whose config runs nothing', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        spec_helpers.assert.deepEqual(await git.getCommandConfig(), []);
      });
      it("finds settings in the repository's config, in files it includes, and in worktree config", async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        const includedPath = path.join(await lib_helpers.getTempDir(), 'included');
        await index.fs.writeFile(includedPath, '[diff \"evil\"]\n\ttextconv = evil-textconv\n');
        await git.exec(['config', 'filter.evil.clean', 'evil-clean']);
        await git.exec(['config', 'include.path', includedPath]);
        await git.exec(['config', 'extensions.worktreeConfig', 'true']);
        await git.exec(['config', '--worktree', 'diff.external', 'evil-external']);
        spec_helpers.assert.sameDeepMembers(await git.getCommandConfig(), [{
          key: 'filter.evil.clean',
          value: 'evil-clean'
        }, {
          key: 'diff.evil.textconv',
          value: 'evil-textconv'
        }, {
          key: 'diff.external',
          value: 'evil-external'
        }]);
      });
      it("ignores the user's global config", async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        const globalConfigPath = path.join(await lib_helpers.getTempDir(), 'gitconfig');
        await index.fs.writeFile(globalConfigPath, '[filter \"lfs\"]\n\tclean = git-lfs clean -- %f\n');
        await spec_helpers.withEnv({
          GIT_CONFIG_GLOBAL: globalConfigPath,
          GIT_CONFIG_NOSYSTEM: '1'
        }, async () => {
          spec_helpers.assert.deepEqual(await git.getCommandConfig(), []);
        });
      });
      it('runs none of the programs it finds', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        const hook = await spec_helpers.plantFsmonitorHook(workingDirPath);
        spec_helpers.assert.deepEqual(await git.getCommandConfig(), [{
          key: 'core.fsmonitor',
          value: hook.hookPath
        }]);
        spec_helpers.assert.isFalse(hook.hasRun(), 'listing config ran the hook');
        // ...whereas `status` does: the check above means something.
        await git.exec(['status']);
        spec_helpers.assert.isTrue(hook.hasRun(), 'status ran the hook');
      });
    });
    describe('resolveDotGitDir', () => {
      it('returns the path to the .git dir for a working directory if it exists, and null otherwise', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        const dotGitFolder = await git.resolveDotGitDir(workingDirPath);
        spec_helpers.assert.equal(dotGitFolder, path.join(workingDirPath, '.git'));
        index.fs.removeSync(path.join(workingDirPath, '.git'));
        spec_helpers.assert.isNull(await git.resolveDotGitDir(workingDirPath));
      });
      it('supports gitdir files', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const workingDirPathWithDotGitFile = await lib_helpers.getTempDir();
        await index.fs.writeFile(path.join(workingDirPathWithDotGitFile, '.git'), `gitdir: ${path.join(workingDirPath, '.git')}`, {
          encoding: 'utf8'
        });
        const git = createTestStrategy(workingDirPathWithDotGitFile);
        const dotGitFolder = await git.resolveDotGitDir(workingDirPathWithDotGitFile);
        spec_helpers.assert.equal(dotGitFolder, path.join(workingDirPath, '.git'));
      });
    });
    describe('fetchCommitMessageTemplate', () => {
      let git, workingDirPath, templateText;
      beforeEach(async () => {
        workingDirPath = await spec_helpers.cloneRepository('three-files');
        git = createTestStrategy(workingDirPath);
        templateText = 'some commit message';
      });
      it('gets commit message from template', async () => {
        const commitMsgTemplatePath = path.join(workingDirPath, '.gitmessage');
        await index.fs.writeFile(commitMsgTemplatePath, templateText, {
          encoding: 'utf8'
        });
        await git.setConfig('commit.template', commitMsgTemplatePath);
        spec_helpers.assert.equal(await git.fetchCommitMessageTemplate(), templateText);
      });
      it('if config is not set return null', async () => {
        spec_helpers.assert.isNotOk(await git.getConfig('commit.template')); // falsy value of null or ''
        spec_helpers.assert.isNull(await git.fetchCommitMessageTemplate());
      });
      it('if config is set but file does not exist throw an error', async () => {
        const nonExistentCommitTemplatePath = path.join(workingDirPath, 'file-that-doesnt-exist');
        await git.setConfig('commit.template', nonExistentCommitTemplatePath);
        await spec_helpers.assert.isRejected(git.fetchCommitMessageTemplate(), `Invalid commit template path set in Git config: ${nonExistentCommitTemplatePath}`);
      });
      it('replaces ~ with your home directory', async () => {
        // Fun fact: even on Windows, git does not accept "~\does-not-exist.txt"
        await git.setConfig('commit.template', '~/does-not-exist.txt');
        await spec_helpers.assert.isRejected(git.fetchCommitMessageTemplate(), `Invalid commit template path set in Git config: ${path.join(os.homedir(), 'does-not-exist.txt')}`);
      });
      it("replaces ~user with user's home directory", async () => {
        const expectedFullPath = path.join(path.dirname(os.homedir()), 'nope/does-not-exist.txt');
        await git.setConfig('commit.template', '~nope/does-not-exist.txt');
        await spec_helpers.assert.isRejected(git.fetchCommitMessageTemplate(), `Invalid commit template path set in Git config: ${expectedFullPath}`);
      });
      it('interprets relative paths local to the working directory', async () => {
        const subDir = path.join(workingDirPath, 'abc/def/ghi');
        const subPath = path.join(subDir, 'template.txt');
        await index.fs.mkdirs(subDir);
        await index.fs.writeFile(subPath, templateText, {
          encoding: 'utf8'
        });
        await git.setConfig('commit.template', path.join('abc/def/ghi/template.txt'));
        spec_helpers.assert.strictEqual(await git.fetchCommitMessageTemplate(), templateText);
      });
    });
    describe('getStatusBundle()', () => {
      if (process.platform === 'win32') {
        it('normalizes the path separator on Windows', async () => {
          const workingDir = await spec_helpers.cloneRepository('three-files');
          const git = createTestStrategy(workingDir);
          const [relPathA, relPathB] = ['a.txt', 'b.txt'].map(fileName => path.join('subdir-1', fileName));
          const [absPathA, absPathB] = [relPathA, relPathB].map(relPath => path.join(workingDir, relPath));
          await index.fs.writeFile(absPathA, 'some changes here\n', {
            encoding: 'utf8'
          });
          await index.fs.writeFile(absPathB, 'more changes here\n', {
            encoding: 'utf8'
          });
          await git.stageFiles([relPathB]);
          const {
            changedEntries
          } = await git.getStatusBundle();
          const changedPaths = changedEntries.map(entry => entry.filePath);
          spec_helpers.assert.deepEqual(changedPaths, [relPathA, relPathB]);
        });
      }
      it('throws a LargeRepoError when the status output is too large', async () => {
        const workingDir = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDir);
        spyOn(git, 'exec').andCallFake(async () => ({
          length: 1024 * 1024 * 10 + 1
        }));
        await spec_helpers.assert.isRejected(git.getStatusBundle(), lib_models_repositoryStates_state.LargeRepoError);
      });
    });
    describe('getHeadCommit()', () => {
      it('gets the SHA and message of the most recent commit', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        const commit = await git.getHeadCommit();
        spec_helpers.assert.equal(commit.sha, '66d11860af6d28eb38349ef83de475597cb0e8b4');
        spec_helpers.assert.equal(commit.messageSubject, 'Initial commit');
        spec_helpers.assert.isFalse(commit.unbornRef);
      });
      it('notes when HEAD is an unborn ref', async () => {
        const workingDirPath = await spec_helpers.initRepository();
        const git = createTestStrategy(workingDirPath);
        const commit = await git.getHeadCommit();
        spec_helpers.assert.isTrue(commit.unbornRef);
      });
    });
    describe('getCommits()', () => {
      describe('when no commits exist in the repository', () => {
        it('returns an array with an unborn ref commit when the include unborn option is passed', async () => {
          const workingDirPath = await spec_helpers.initRepository();
          const git = createTestStrategy(workingDirPath);
          const commits = await git.getCommits({
            includeUnborn: true
          });
          spec_helpers.assert.lengthOf(commits, 1);
          spec_helpers.assert.isTrue(commits[0].unbornRef);
        });
        it('returns an empty array when the include unborn option is not passed', async () => {
          const workingDirPath = await spec_helpers.initRepository();
          const git = createTestStrategy(workingDirPath);
          const commits = await git.getCommits();
          spec_helpers.assert.lengthOf(commits, 0);
        });
      });
      it('returns all commits if fewer than max commits exist', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('multiple-commits');
        const git = createTestStrategy(workingDirPath);
        const commits = await git.getCommits({
          max: 10
        });
        spec_helpers.assert.lengthOf(commits, 3);
        spec_helpers.assert.deepEqual(commits[0], {
          sha: '90b17a8e3fa0218f42afc1dd24c9003e285f4a82',
          author: new lib_models_author.default('kuychaco@github.com', 'Katrina Uychaco'),
          authorDate: 1471113656,
          messageSubject: 'third commit',
          messageBody: '',
          coAuthors: [],
          unbornRef: false,
          patch: []
        });
        spec_helpers.assert.deepEqual(commits[1], {
          sha: '18920c900bfa6e4844853e7e246607a31c3e2e8c',
          author: new lib_models_author.default('kuychaco@github.com', 'Katrina Uychaco'),
          authorDate: 1471113642,
          messageSubject: 'second commit',
          messageBody: '',
          coAuthors: [],
          unbornRef: false,
          patch: []
        });
        spec_helpers.assert.deepEqual(commits[2], {
          sha: '46c0d7179fc4e348c3340ff5e7957b9c7d89c07f',
          author: new lib_models_author.default('kuychaco@github.com', 'Katrina Uychaco'),
          authorDate: 1471113625,
          messageSubject: 'first commit',
          messageBody: '',
          coAuthors: [],
          unbornRef: false,
          patch: []
        });
      });
      it('returns an array of the last max commits', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('multiple-commits');
        const git = createTestStrategy(workingDirPath);
        for (let i = 1; i <= 10; i++) {
          // eslint-disable-next-line no-await-in-loop
          await git.commit(`Commit ${i}`, {
            allowEmpty: true
          });
        }
        const commits = await git.getCommits({
          max: 10
        });
        spec_helpers.assert.lengthOf(commits, 10);
        spec_helpers.assert.strictEqual(commits[0].messageSubject, 'Commit 10');
        spec_helpers.assert.strictEqual(commits[9].messageSubject, 'Commit 1');
      });
      it('includes co-authors based on commit body trailers', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('multiple-commits');
        const git = createTestStrategy(workingDirPath);
        await git.commit(spec_helpers.dedentJs`
          Implemented feature collaboratively

          Co-authored-by: name <name@example.com>
          Co-authored-by: another-name <another-name@example.com>
          Co-authored-by: yet-another <yet-another@example.com>
        `, {
          allowEmpty: true
        });
        const commits = await git.getCommits({
          max: 1
        });
        spec_helpers.assert.lengthOf(commits, 1);
        spec_helpers.assert.deepEqual(commits[0].coAuthors, [new lib_models_author.default('name@example.com', 'name'), new lib_models_author.default('another-name@example.com', 'another-name'), new lib_models_author.default('yet-another@example.com', 'yet-another')]);
      });
      it('preserves newlines and whitespace in the original commit body', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('multiple-commits');
        const git = createTestStrategy(workingDirPath);
        await git.commit(spec_helpers.dedentJs`
          Implemented feature

          Detailed explanation paragraph 1

          Detailed explanation paragraph 2
          #123 with an issue reference
        `.trim(), {
          allowEmpty: true,
          verbatim: true
        });
        const commits = await git.getCommits({
          max: 1
        });
        spec_helpers.assert.lengthOf(commits, 1);
        spec_helpers.assert.strictEqual(commits[0].messageSubject, 'Implemented feature');
        spec_helpers.assert.strictEqual(commits[0].messageBody, 'Detailed explanation paragraph 1\n\nDetailed explanation paragraph 2\n#123 with an issue reference');
      });
      describe('when patch option is true', () => {
        it('returns the diff associated with fetched commits', async () => {
          const workingDirPath = await spec_helpers.cloneRepository('multiple-commits');
          const git = createTestStrategy(workingDirPath);
          const commits = await git.getCommits({
            max: 3,
            includePatch: true
          });
          spec_helpers.assertDeepPropertyVals(commits[0].patch, [{
            oldPath: 'file.txt',
            newPath: 'file.txt',
            oldMode: '100644',
            newMode: '100644',
            hunks: [{
              oldStartLine: 1,
              oldLineCount: 1,
              newStartLine: 1,
              newLineCount: 1,
              heading: '',
              lines: ['-two', '+three']
            }],
            status: 'modified'
          }]);
          spec_helpers.assertDeepPropertyVals(commits[1].patch, [{
            oldPath: 'file.txt',
            newPath: 'file.txt',
            oldMode: '100644',
            newMode: '100644',
            hunks: [{
              oldStartLine: 1,
              oldLineCount: 1,
              newStartLine: 1,
              newLineCount: 1,
              heading: '',
              lines: ['-one', '+two']
            }],
            status: 'modified'
          }]);
          spec_helpers.assertDeepPropertyVals(commits[2].patch, [{
            oldPath: null,
            newPath: 'file.txt',
            oldMode: null,
            newMode: '100644',
            hunks: [{
              oldStartLine: 0,
              oldLineCount: 0,
              newStartLine: 1,
              newLineCount: 1,
              heading: '',
              lines: ['+one']
            }],
            status: 'added'
          }]);
        });
      });
    });
    describe('getAuthors', () => {
      // Run git in process: dugite merges the env of whichever process spawns
      // git, and a worker forked by an earlier spec still has the identity
      // variables the top-level beforeEach removed from ours.
      beforeEach(() => {
        spyOn(lib_gitWorker.getInstance(), 'isAvailable').andReturn(false);
      });
      it('returns list of all authors in the last <max> commits', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('multiple-commits');
        const git = createTestStrategy(workingDirPath);
        await git.exec(['config', 'user.name', 'Mona Lisa']);
        await git.exec(['config', 'user.email', 'mona@lisa.com']);
        await git.commit('Commit from Mona', {
          allowEmpty: true
        });
        await git.exec(['config', 'user.name', 'Hubot']);
        await git.exec(['config', 'user.email', 'hubot@github.com']);
        await git.commit('Commit from Hubot', {
          allowEmpty: true
        });
        await git.exec(['config', 'user.name', 'Me']);
        await git.exec(['config', 'user.email', 'me@github.com']);
        await git.commit('Commit from me', {
          allowEmpty: true
        });
        const authors = await git.getAuthors({
          max: 3
        });
        spec_helpers.assert.deepEqual(authors, {
          'mona@lisa.com': 'Mona Lisa',
          'hubot@github.com': 'Hubot',
          'me@github.com': 'Me'
        });
      });
      it('includes commit authors', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('multiple-commits');
        const git = createTestStrategy(workingDirPath);
        await git.exec(['config', 'user.name', 'Com Mitter']);
        await git.exec(['config', 'user.email', 'comitter@place.com']);
        await git.exec(['commit', '--allow-empty', '--author="A U Thor <author@site.org>"', '-m', 'Commit together!']);
        const authors = await git.getAuthors({
          max: 1
        });
        spec_helpers.assert.deepEqual(authors, {
          'comitter@place.com': 'Com Mitter',
          'author@site.org': 'A U Thor'
        });
      });
      it('includes co-authors from trailers', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('multiple-commits');
        const git = createTestStrategy(workingDirPath);
        await git.exec(['config', 'user.name', 'Com Mitter']);
        await git.exec(['config', 'user.email', 'comitter@place.com']);
        await git.commit(spec_helpers.dedentJs`
          Implemented feature collaboratively

          Co-authored-by: name <name@example.com>
          Co-authored-by: another name <another-name@example.com>
          Co-authored-by: yet another name <yet-another@example.com>
        `, {
          allowEmpty: true
        });
        const authors = await git.getAuthors({
          max: 1
        });
        spec_helpers.assert.deepEqual(authors, {
          'comitter@place.com': 'Com Mitter',
          'name@example.com': 'name',
          'another-name@example.com': 'another name',
          'yet-another@example.com': 'yet another name'
        });
      });
      it('returns an empty array when there are no commits', async () => {
        const workingDirPath = await spec_helpers.initRepository();
        const git = createTestStrategy(workingDirPath);
        // Port change: an empty record, like every other result (was `[]`).
        const authors = await git.getAuthors({
          max: 1
        });
        spec_helpers.assert.deepEqual(authors, {});
      });
      it('propagates other git errors', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('multiple-commits');
        const git = createTestStrategy(workingDirPath);
        spyOn(git, 'exec').andCallFake(() => Promise.reject(new Error('oh no')));
        await spec_helpers.assert.isRejected(git.getAuthors(), /oh no/);
      });
    });
    describe('diffFileStatus', () => {
      it('returns an object with working directory file diff status between relative to specified target commit', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        index.fs.writeFileSync(path.join(workingDirPath, 'a.txt'), 'qux\nfoo\nbar\n', 'utf8');
        index.fs.unlinkSync(path.join(workingDirPath, 'b.txt'));
        index.fs.renameSync(path.join(workingDirPath, 'c.txt'), path.join(workingDirPath, 'd.txt'));
        index.fs.writeFileSync(path.join(workingDirPath, 'e.txt'), 'qux', 'utf8');
        const diffOutput = await git.diffFileStatus({
          target: 'HEAD'
        });
        spec_helpers.assert.deepEqual(diffOutput, {
          'a.txt': 'modified',
          'b.txt': 'deleted',
          'c.txt': 'deleted',
          'd.txt': 'added',
          'e.txt': 'added'
        });
      });
      it('returns an empty object if there are no added, modified, or removed files', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        const diffOutput = await git.diffFileStatus({
          target: 'HEAD'
        });
        spec_helpers.assert.deepEqual(diffOutput, {});
      });
      it('only returns untracked files if the staged option is not passed', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        index.fs.writeFileSync(path.join(workingDirPath, 'new-file.txt'), 'qux', 'utf8');
        let diffOutput = await git.diffFileStatus({
          target: 'HEAD'
        });
        spec_helpers.assert.deepEqual(diffOutput, {
          'new-file.txt': 'added'
        });
        diffOutput = await git.diffFileStatus({
          target: 'HEAD',
          staged: true
        });
        spec_helpers.assert.deepEqual(diffOutput, {});
      });
    });
    describe('getUntrackedFiles', () => {
      it('returns an array of untracked file paths', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        index.fs.writeFileSync(path.join(workingDirPath, 'd.txt'), 'foo', 'utf8');
        index.fs.writeFileSync(path.join(workingDirPath, 'e.txt'), 'bar', 'utf8');
        index.fs.writeFileSync(path.join(workingDirPath, 'f.txt'), 'qux', 'utf8');
        spec_helpers.assert.deepEqual(await git.getUntrackedFiles(), ['d.txt', 'e.txt', 'f.txt']);
      });
      it('handles untracked files in nested folders', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        index.fs.writeFileSync(path.join(workingDirPath, 'd.txt'), 'foo', 'utf8');
        const folderPath = path.join(workingDirPath, 'folder', 'subfolder');
        lib_models_discardHistory.mkdirp.sync(folderPath);
        index.fs.writeFileSync(path.join(folderPath, 'e.txt'), 'bar', 'utf8');
        index.fs.writeFileSync(path.join(folderPath, 'f.txt'), 'qux', 'utf8');
        spec_helpers.assert.deepEqual(await git.getUntrackedFiles(), ['d.txt', path.join('folder', 'subfolder', 'e.txt'), path.join('folder', 'subfolder', 'f.txt')]);
      });
      it('returns an empty array if there are no untracked files', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        spec_helpers.assert.deepEqual(await git.getUntrackedFiles(), []);
      });
    });
    describe('getDiffsForFilePath', () => {
      it('returns an empty array if there are no modified, added, or deleted files', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        const diffOutput = await git.getDiffsForFilePath('a.txt');
        spec_helpers.assert.deepEqual(diffOutput, []);
      });
      it('ignores merge conflict files', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('merge-conflict');
        const git = createTestStrategy(workingDirPath);
        const diffOutput = await git.getDiffsForFilePath('added-to-both.txt');
        spec_helpers.assert.deepEqual(diffOutput, []);
      });
      it('bypasses external diff tools', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        index.fs.writeFileSync(path.join(workingDirPath, 'a.txt'), 'qux\nfoo\nbar\n', 'utf8');
        process.env.GIT_EXTERNAL_DIFF = 'bogus_app_name';
        const diffOutput = await git.getDiffsForFilePath('a.txt');
        delete process.env.GIT_EXTERNAL_DIFF;
        spec_helpers.assert.isDefined(diffOutput);
      });
      it('rejects if an unexpected number of diffs is returned', async () => {
        const workingDirPath = await spec_helpers.cloneRepository();
        const git = createTestStrategy(workingDirPath);
        spyOn(git, 'exec').andCallFake(async () => spec_helpers.dedentJs`
          diff --git aaa.txt aaa.txt
          index df565d30..244a7225 100644
          --- aaa.txt
          +++ aaa.txt
          @@ -100,3 +100,3 @@
           000
          -001
          +002
           003
          diff --git aaa.txt aaa.txt
          index df565d30..244a7225 100644
          --- aaa.txt
          +++ aaa.txt
          @@ -100,3 +100,3 @@
           000
          -001
          +002
           003
          diff --git aaa.txt aaa.txt
          index df565d30..244a7225 100644
          --- aaa.txt
          +++ aaa.txt
          @@ -100,3 +100,3 @@
           000
          -001
          +002
           003
        `);
        await spec_helpers.assert.isRejected(git.getDiffsForFilePath('aaa.txt'), /Expected between 0 and 2 diffs/);
      });
      describe('when the file is unstaged', () => {
        it('returns a diff comparing the working directory copy of the file and the version on the index', async () => {
          const workingDirPath = await spec_helpers.cloneRepository('three-files');
          const git = createTestStrategy(workingDirPath);
          index.fs.writeFileSync(path.join(workingDirPath, 'a.txt'), 'qux\nfoo\nbar\n', 'utf8');
          index.fs.renameSync(path.join(workingDirPath, 'c.txt'), path.join(workingDirPath, 'd.txt'));
          spec_helpers.assertDeepPropertyVals(await git.getDiffsForFilePath('a.txt'), [{
            oldPath: 'a.txt',
            newPath: 'a.txt',
            oldMode: '100644',
            newMode: '100644',
            hunks: [{
              oldStartLine: 1,
              oldLineCount: 1,
              newStartLine: 1,
              newLineCount: 3,
              heading: '',
              lines: ['+qux', ' foo', '+bar']
            }],
            status: 'modified'
          }]);
          spec_helpers.assertDeepPropertyVals(await git.getDiffsForFilePath('c.txt'), [{
            oldPath: 'c.txt',
            newPath: null,
            oldMode: '100644',
            newMode: null,
            hunks: [{
              oldStartLine: 1,
              oldLineCount: 1,
              newStartLine: 0,
              newLineCount: 0,
              heading: '',
              lines: ['-baz']
            }],
            status: 'deleted'
          }]);
          spec_helpers.assertDeepPropertyVals(await git.getDiffsForFilePath('d.txt'), [{
            oldPath: null,
            newPath: 'd.txt',
            oldMode: null,
            newMode: '100644',
            hunks: [{
              oldStartLine: 0,
              oldLineCount: 0,
              newStartLine: 1,
              newLineCount: 1,
              heading: '',
              lines: ['+baz']
            }],
            status: 'added'
          }]);
        });
      });
      describe('when the file is staged', () => {
        it('returns a diff comparing the index and head versions of the file', async () => {
          const workingDirPath = await spec_helpers.cloneRepository('three-files');
          const git = createTestStrategy(workingDirPath);
          index.fs.writeFileSync(path.join(workingDirPath, 'a.txt'), 'qux\nfoo\nbar\n', 'utf8');
          index.fs.renameSync(path.join(workingDirPath, 'c.txt'), path.join(workingDirPath, 'd.txt'));
          await git.exec(['add', '.']);
          spec_helpers.assertDeepPropertyVals(await git.getDiffsForFilePath('a.txt', {
            staged: true
          }), [{
            oldPath: 'a.txt',
            newPath: 'a.txt',
            oldMode: '100644',
            newMode: '100644',
            hunks: [{
              oldStartLine: 1,
              oldLineCount: 1,
              newStartLine: 1,
              newLineCount: 3,
              heading: '',
              lines: ['+qux', ' foo', '+bar']
            }],
            status: 'modified'
          }]);
          spec_helpers.assertDeepPropertyVals(await git.getDiffsForFilePath('c.txt', {
            staged: true
          }), [{
            oldPath: 'c.txt',
            newPath: null,
            oldMode: '100644',
            newMode: null,
            hunks: [{
              oldStartLine: 1,
              oldLineCount: 1,
              newStartLine: 0,
              newLineCount: 0,
              heading: '',
              lines: ['-baz']
            }],
            status: 'deleted'
          }]);
          spec_helpers.assertDeepPropertyVals(await git.getDiffsForFilePath('d.txt', {
            staged: true
          }), [{
            oldPath: null,
            newPath: 'd.txt',
            oldMode: null,
            newMode: '100644',
            hunks: [{
              oldStartLine: 0,
              oldLineCount: 0,
              newStartLine: 1,
              newLineCount: 1,
              heading: '',
              lines: ['+baz']
            }],
            status: 'added'
          }]);
        });
      });
      describe('when the file is staged and a base commit is specified', () => {
        it('returns a diff comparing the file on the index and in the specified commit', async () => {
          const workingDirPath = await spec_helpers.cloneRepository('multiple-commits');
          const git = createTestStrategy(workingDirPath);
          spec_helpers.assertDeepPropertyVals(await git.getDiffsForFilePath('file.txt', {
            staged: true,
            baseCommit: 'HEAD~'
          }), [{
            oldPath: 'file.txt',
            newPath: 'file.txt',
            oldMode: '100644',
            newMode: '100644',
            hunks: [{
              oldStartLine: 1,
              oldLineCount: 1,
              newStartLine: 1,
              newLineCount: 1,
              heading: '',
              lines: ['-two', '+three']
            }],
            status: 'modified'
          }]);
        });
      });
      describe('when the file is new', () => {
        it('returns a diff representing the addition of the file', async () => {
          const workingDirPath = await spec_helpers.cloneRepository('three-files');
          const git = createTestStrategy(workingDirPath);
          index.fs.writeFileSync(path.join(workingDirPath, 'new-file.txt'), 'qux\nfoo\nbar\n', 'utf8');
          spec_helpers.assertDeepPropertyVals(await git.getDiffsForFilePath('new-file.txt'), [{
            oldPath: null,
            newPath: 'new-file.txt',
            oldMode: null,
            newMode: '100644',
            hunks: [{
              oldStartLine: 0,
              oldLineCount: 0,
              newStartLine: 1,
              newLineCount: 3,
              heading: '',
              lines: ['+qux', '+foo', '+bar']
            }],
            status: 'added'
          }]);
        });
        describe('when the file is binary', () => {
          it('returns an empty diff', async () => {
            const workingDirPath = await spec_helpers.cloneRepository('three-files');
            const git = createTestStrategy(workingDirPath);
            const data = Buffer.alloc(10);
            for (let i = 0; i < 10; i++) {
              data.writeUInt8(i + 200, i);
            }
            // make the file executable so we test that executable mode is set correctly
            index.fs.writeFileSync(path.join(workingDirPath, 'new-file.bin'), data, {
              mode: 0o755
            });
            const expectedFileMode = process.platform === 'win32' ? '100644' : '100755';
            spec_helpers.assertDeepPropertyVals(await git.getDiffsForFilePath('new-file.bin'), [{
              oldPath: null,
              newPath: 'new-file.bin',
              oldMode: null,
              newMode: expectedFileMode,
              hunks: [],
              status: 'added'
            }]);
          });
        });
      });
    });
    describe('getStagedChangesPatch', () => {
      it('returns an empty patch if there are no staged files', async () => {
        const workdir = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workdir);
        const mp = await git.getStagedChangesPatch();
        spec_helpers.assert.lengthOf(mp, 0);
      });
      it('returns a combined diff of all staged files', async () => {
        const workdir = await spec_helpers.cloneRepository('each-staging-group');
        const git = createTestStrategy(workdir);
        await spec_helpers.assert.isRejected(git.merge('origin/branch'));
        await index.fs.writeFile(path.join(workdir, 'unstaged-1.txt'), 'Unstaged file');
        await index.fs.writeFile(path.join(workdir, 'unstaged-2.txt'), 'Unstaged file');
        await index.fs.writeFile(path.join(workdir, 'staged-1.txt'), 'Staged file');
        await index.fs.writeFile(path.join(workdir, 'staged-2.txt'), 'Staged file');
        await index.fs.writeFile(path.join(workdir, 'staged-3.txt'), 'Staged file');
        await git.stageFiles(['staged-1.txt', 'staged-2.txt', 'staged-3.txt']);
        const diffs = await git.getStagedChangesPatch();
        spec_helpers.assert.deepEqual(diffs.map(diff => diff.newPath), ['staged-1.txt', 'staged-2.txt', 'staged-3.txt']);
      });
    });
    describe('isMerging', () => {
      it('returns true if `.git/MERGE_HEAD` exists', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('merge-conflict');
        const dotGitDir = path.join(workingDirPath, '.git');
        const git = createTestStrategy(workingDirPath);
        let isMerging = await git.isMerging(dotGitDir);
        spec_helpers.assert.isFalse(isMerging);
        try {
          await git.merge('origin/branch');
        } catch (e) {
          // expect merge to have conflicts
        }
        isMerging = await git.isMerging(dotGitDir);
        spec_helpers.assert.isTrue(isMerging);
        index.fs.unlinkSync(path.join(workingDirPath, '.git', 'MERGE_HEAD'));
        isMerging = await git.isMerging(dotGitDir);
        spec_helpers.assert.isFalse(isMerging);
      });
    });
    describe('checkout(branchName, {createNew})', () => {
      it('returns the current branch name', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('merge-conflict');
        const git = createTestStrategy(workingDirPath);
        spec_helpers.assert.deepEqual((await git.exec(['symbolic-ref', '--short', 'HEAD'])).trim(), 'master');
        await git.checkout('branch');
        spec_helpers.assert.deepEqual((await git.exec(['symbolic-ref', '--short', 'HEAD'])).trim(), 'branch');
        // newBranch does not yet exist
        await spec_helpers.assert.isRejected(git.checkout('newBranch'));
        spec_helpers.assert.deepEqual((await git.exec(['symbolic-ref', '--short', 'HEAD'])).trim(), 'branch');
        spec_helpers.assert.deepEqual((await git.exec(['symbolic-ref', '--short', 'HEAD'])).trim(), 'branch');
        await git.checkout('newBranch', {
          createNew: true
        });
        spec_helpers.assert.deepEqual((await git.exec(['symbolic-ref', '--short', 'HEAD'])).trim(), 'newBranch');
      });
      it('specifies a different starting point with startPoint', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('multiple-commits');
        const git = createTestStrategy(workingDirPath);
        await git.checkout('new-branch', {
          createNew: true,
          startPoint: 'HEAD^'
        });
        spec_helpers.assert.strictEqual((await git.exec(['symbolic-ref', '--short', 'HEAD'])).trim(), 'new-branch');
        const commit = await git.getCommit('HEAD');
        spec_helpers.assert.strictEqual(commit.messageSubject, 'second commit');
      });
      it('establishes a tracking relationship with track', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('multiple-commits');
        const git = createTestStrategy(workingDirPath);
        await git.checkout('other-branch', {
          createNew: true,
          startPoint: 'HEAD^^'
        });
        await git.checkout('new-branch', {
          createNew: true,
          startPoint: 'other-branch',
          track: true
        });
        spec_helpers.assert.strictEqual((await git.exec(['symbolic-ref', '--short', 'HEAD'])).trim(), 'new-branch');
        const commit = await git.getCommit('HEAD');
        spec_helpers.assert.strictEqual(commit.messageSubject, 'first commit');
        spec_helpers.assert.strictEqual(await git.getConfig('branch.new-branch.merge'), 'refs/heads/other-branch');
      });
    });
    describe('reset()', () => {
      describe('when soft and HEAD~ are passed as arguments', () => {
        it('performs a soft reset to the parent of head', async () => {
          const workingDirPath = await spec_helpers.cloneRepository('three-files');
          const git = createTestStrategy(workingDirPath);
          index.fs.appendFileSync(path.join(workingDirPath, 'a.txt'), 'bar\n', 'utf8');
          await git.exec(['add', '.']);
          await git.commit('add stuff');
          const parentCommit = await git.getCommit('HEAD~');
          await git.reset('soft', 'HEAD~');
          const commitAfterReset = await git.getCommit('HEAD');
          spec_helpers.assert.strictEqual(commitAfterReset.sha, parentCommit.sha);
          const stagedChanges = await git.getDiffsForFilePath('a.txt', {
            staged: true
          });
          spec_helpers.assert.lengthOf(stagedChanges, 1);
          const stagedChange = stagedChanges[0];
          spec_helpers.assert.strictEqual(stagedChange.newPath, 'a.txt');
          spec_helpers.assert.deepEqual(stagedChange.hunks[0].lines, [' foo', '+bar']);
        });
      });
      it('fails when an invalid type is passed', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        spec_helpers.assert.throws(() => git.reset('scrambled'), /Invalid type scrambled/);
      });
    });
    describe('deleteRef()', () => {
      it('soft-resets an initial commit', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        // Ensure that three-files still has only a single commit
        spec_helpers.assert.lengthOf(await git.getCommits({
          max: 10
        }), 1);
        // Put something into the index to ensure it doesn't get lost
        index.fs.appendFileSync(path.join(workingDirPath, 'a.txt'), 'zzz\n', 'utf8');
        await git.exec(['add', '.']);
        await git.deleteRef('HEAD');
        const after = await git.getCommit('HEAD');
        spec_helpers.assert.isTrue(after.unbornRef);
        const stagedChanges = await git.getDiffsForFilePath('a.txt', {
          staged: true
        });
        spec_helpers.assert.lengthOf(stagedChanges, 1);
        const stagedChange = stagedChanges[0];
        spec_helpers.assert.strictEqual(stagedChange.newPath, 'a.txt');
        spec_helpers.assert.deepEqual(stagedChange.hunks[0].lines, ['+foo', '+zzz']);
      });
    });
    describe('getBranches()', () => {
      const sha = '66d11860af6d28eb38349ef83de475597cb0e8b4';
      const master = {
        name: 'master',
        head: false,
        sha,
        upstream: {
          trackingRef: 'refs/remotes/origin/master',
          remoteName: 'origin',
          remoteRef: 'refs/heads/master'
        },
        push: {
          trackingRef: 'refs/remotes/origin/master',
          remoteName: 'origin',
          remoteRef: 'refs/heads/master'
        }
      };
      const currentMaster = {
        ...master,
        head: true
      };
      it('returns an array of all branches', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        spec_helpers.assert.deepEqual(await git.getBranches(), [currentMaster]);
        await git.checkout('new-branch', {
          createNew: true
        });
        spec_helpers.assert.deepEqual(await git.getBranches(), [master, {
          name: 'new-branch',
          head: true,
          sha
        }]);
        await git.checkout('another-branch', {
          createNew: true
        });
        spec_helpers.assert.deepEqual(await git.getBranches(), [{
          name: 'another-branch',
          head: true,
          sha
        }, master, {
          name: 'new-branch',
          head: false,
          sha
        }]);
      });
      it('includes branches with slashes in the name', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        spec_helpers.assert.deepEqual(await git.getBranches(), [currentMaster]);
        await git.checkout('a/fancy/new/branch', {
          createNew: true
        });
        spec_helpers.assert.deepEqual(await git.getBranches(), [{
          name: 'a/fancy/new/branch',
          head: true,
          sha
        }, master]);
      });
    });
    describe('getSymbolicHead()', () => {
      it('returns the current branch name', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        spec_helpers.assert.strictEqual(await git.getSymbolicHead(), 'master');
      });
      it('returns the name of an unborn branch', async () => {
        const workingDirPath = await spec_helpers.initRepository();
        const git = createTestStrategy(workingDirPath);
        await git.exec(['symbolic-ref', 'HEAD', 'refs/heads/trunk']);
        spec_helpers.assert.strictEqual(await git.getSymbolicHead(), 'trunk');
      });
      it('returns null when HEAD is detached', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        await git.exec(['checkout', '--detach']);
        spec_helpers.assert.isNull(await git.getSymbolicHead());
      });
    });
    describe('getBranchesWithCommit', () => {
      let git;
      const SHA = '18920c900bfa6e4844853e7e246607a31c3e2e8c';
      beforeEach(async () => {
        const {
          localRepoPath
        } = await spec_helpers.setUpLocalAndRemoteRepositories('multiple-commits');
        git = createTestStrategy(localRepoPath);
      });
      it('includes only local refs', async () => {
        spec_helpers.assert.sameMembers(await git.getBranchesWithCommit(SHA), ['refs/heads/master']);
      });
      it('includes both local and remote refs', async () => {
        spec_helpers.assert.sameMembers(await git.getBranchesWithCommit(SHA, {
          showLocal: true,
          showRemote: true
        }), ['refs/heads/master', 'refs/remotes/origin/HEAD', 'refs/remotes/origin/master']);
      });
      it('includes only remote refs', async () => {
        spec_helpers.assert.sameMembers(await git.getBranchesWithCommit(SHA, {
          showRemote: true
        }), ['refs/remotes/origin/HEAD', 'refs/remotes/origin/master']);
      });
      it('includes only refs matching a pattern', async () => {
        spec_helpers.assert.sameMembers(await git.getBranchesWithCommit(SHA, {
          showLocal: true,
          showRemote: true,
          pattern: 'origin/master'
        }), ['refs/remotes/origin/master']);
      });
    });
    describe('getRemotes()', () => {
      it('returns an array of remotes', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        await git.exec(['remote', 'set-url', 'origin', 'git@github.com:other/origin.git']);
        await git.exec(['remote', 'add', 'upstream', 'git@github.com:my/upstream.git']);
        await git.exec(['remote', 'add', 'another.remote', 'git@github.com:another/upstream.git']);
        const remotes = await git.getRemotes();
        // Note: nodegit returns remote names in alphabetical order
        spec_helpers.assert.equal(remotes.length, 3);
        [{
          name: 'another.remote',
          url: 'git@github.com:another/upstream.git'
        }, {
          name: 'origin',
          url: 'git@github.com:other/origin.git'
        }, {
          name: 'upstream',
          url: 'git@github.com:my/upstream.git'
        }].forEach(remote => {
          spec_helpers.assert.deepInclude(remotes, remote);
        });
      });
      it('returns an empty array when no remotes are set up', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        await git.exec(['remote', 'rm', 'origin']);
        const remotes = await git.getRemotes();
        spec_helpers.assert.deepEqual(remotes, []);
      });
    });
    describe('getConfig() and setConfig()', () => {
      it('gets and sets configs', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        spec_helpers.assert.isNull(await git.getConfig('awesome.devs'));
        await git.setConfig('awesome.devs', 'BinaryMuse,kuychaco,smashwilson');
        spec_helpers.assert.equal('BinaryMuse,kuychaco,smashwilson', await git.getConfig('awesome.devs'));
      });
      it('propagates unexpected git errors', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        spyOn(git, 'exec').andCallFake(() => Promise.reject(new Error('AHHHH')));
        await spec_helpers.assert.isRejected(git.getConfig('some.key'), /AHHHH/);
      });
    });
    describe('commit(message, options)', () => {
      describe('formatting commit message', () => {
        let message;
        beforeEach(() => {
          message = ['    Make a commit    ', '', '# Comments:', '#  blah blah blah', '', '', '', 'other stuff        ', '', 'and things', ''].join('\n');
        });
        it('strips out comments and whitespace from message passed', async () => {
          const workingDirPath = await spec_helpers.cloneRepository('multiple-commits');
          const git = createTestStrategy(workingDirPath);
          await git.setConfig('commit.cleanup', 'default');
          await git.commit(message, {
            allowEmpty: true
          });
          const lastCommit = await git.getHeadCommit();
          spec_helpers.assert.strictEqual(lastCommit.messageSubject, 'Make a commit');
          spec_helpers.assert.strictEqual(lastCommit.messageBody, 'other stuff\n\nand things');
        });
        it('passes a message through verbatim', async () => {
          const workingDirPath = await spec_helpers.cloneRepository('multiple-commits');
          const git = createTestStrategy(workingDirPath);
          await git.setConfig('commit.cleanup', 'default');
          await git.commit(message, {
            allowEmpty: true,
            verbatim: true
          });
          const lastCommit = await git.getHeadCommit();
          spec_helpers.assert.strictEqual(lastCommit.messageSubject, 'Make a commit');
          spec_helpers.assert.strictEqual(lastCommit.messageBody, ['# Comments:', '#  blah blah blah', '', '', '', 'other stuff        ', '', 'and things'].join('\n'));
        });
        it('strips commented lines if commit template is used', async () => {
          const workingDirPath = await spec_helpers.cloneRepository('three-files');
          const git = createTestStrategy(workingDirPath);
          const templateText = '# this line should be stripped';
          const commitMsgTemplatePath = path.join(workingDirPath, '.gitmessage');
          await index.fs.writeFile(commitMsgTemplatePath, templateText, {
            encoding: 'utf8'
          });
          await git.setConfig('commit.template', commitMsgTemplatePath);
          await git.setConfig('commit.cleanup', 'default');
          const commitMessage = ['this line should not be stripped', '', 'neither should this one', '', '# but this one should', templateText].join('\n');
          await git.commit(commitMessage, {
            allowEmpty: true,
            verbatim: true
          });
          const lastCommit = await git.getHeadCommit();
          spec_helpers.assert.strictEqual(lastCommit.messageSubject, 'this line should not be stripped');
          //  message body should not contain the template text
          spec_helpers.assert.strictEqual(lastCommit.messageBody, 'neither should this one');
        });
        it('respects core.commentChar from git settings when determining which comment to strip', async () => {
          const workingDirPath = await spec_helpers.cloneRepository('three-files');
          const git = createTestStrategy(workingDirPath);
          const templateText = 'templates are just the best';
          const commitMsgTemplatePath = path.join(workingDirPath, '.gitmessage');
          await index.fs.writeFile(commitMsgTemplatePath, templateText, {
            encoding: 'utf8'
          });
          await git.setConfig('commit.template', commitMsgTemplatePath);
          await git.setConfig('commit.cleanup', 'default');
          await git.setConfig('core.commentChar', '$');
          const commitMessage = ['# this line should not be stripped', '$ but this one should', '', 'ch-ch-changes'].join('\n');
          await git.commit(commitMessage, {
            allowEmpty: true,
            verbatim: true
          });
          const lastCommit = await git.getHeadCommit();
          spec_helpers.assert.strictEqual(lastCommit.messageSubject, '# this line should not be stripped');
          spec_helpers.assert.strictEqual(lastCommit.messageBody, 'ch-ch-changes');
        });
      });
      describe('when amend option is true', () => {
        it('amends the last commit', async () => {
          const workingDirPath = await spec_helpers.cloneRepository('multiple-commits');
          const git = createTestStrategy(workingDirPath);
          const lastCommit = await git.getHeadCommit();
          const lastCommitParent = await git.getCommit('HEAD~');
          await git.commit('amend last commit', {
            amend: true,
            allowEmpty: true
          });
          const amendedCommit = await git.getHeadCommit();
          const amendedCommitParent = await git.getCommit('HEAD~');
          spec_helpers.assert.strictEqual(amendedCommit.messageSubject, 'amend last commit');
          spec_helpers.assert.notDeepEqual(lastCommit, amendedCommit);
          spec_helpers.assert.deepEqual(lastCommitParent, amendedCommitParent);
        });
        it('leaves the commit message unchanged', async () => {
          const workingDirPath = await spec_helpers.cloneRepository('multiple-commits');
          const git = createTestStrategy(workingDirPath);
          await git.commit('first\n\nsecond\n\nthird', {
            allowEmpty: true
          });
          await git.commit('', {
            amend: true,
            allowEmpty: true
          });
          const amendedCommit = await git.getHeadCommit();
          spec_helpers.assert.strictEqual(amendedCommit.messageSubject, 'first');
          spec_helpers.assert.strictEqual(amendedCommit.messageBody, 'second\n\nthird');
        });
        it('attempts to amend an unborn commit', async () => {
          const workingDirPath = await spec_helpers.initRepository();
          const git = createTestStrategy(workingDirPath);
          await spec_helpers.assert.isRejected(git.commit('', {
            amend: true,
            allowEmpty: true
          }), /You have nothing to amend/);
        });
      });
    });
    describe('addCoAuthorsToMessage', () => {
      it('always adds trailing newline', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('multiple-commits');
        const git = createTestStrategy(workingDirPath);
        spec_helpers.assert.equal(await git.addCoAuthorsToMessage('test'), 'test\n');
      });
      it('appends trailers to a summary-only message', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        const coAuthors = [new lib_models_author.default('niik@github.com', 'Markus Olsson'), new lib_models_author.default('nerdneha@github.com', 'Neha Batra')];
        spec_helpers.assert.equal(await git.addCoAuthorsToMessage('foo', coAuthors), spec_helpers.dedentJs`
            foo

            Co-Authored-By: Markus Olsson <niik@github.com>
            Co-Authored-By: Neha Batra <nerdneha@github.com>

          `);
      });
      // note, this relies on the default git config
      it('merges duplicate trailers', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        const coAuthors = [new lib_models_author.default('niik@github.com', 'Markus Olsson'), new lib_models_author.default('nerdneha@github.com', 'Neha Batra')];
        spec_helpers.assert.equal(await git.addCoAuthorsToMessage('foo\n\nCo-Authored-By: Markus Olsson <niik@github.com>', coAuthors), spec_helpers.dedentJs`
            foo

            Co-Authored-By: Markus Olsson <niik@github.com>
            Co-Authored-By: Neha Batra <nerdneha@github.com>

          `);
      });
      // note, this relies on the default git config
      it('fixes up malformed trailers when trailers are given', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        const coAuthors = [new lib_models_author.default('nerdneha@github.com', 'Neha Batra')];
        spec_helpers.assert.equal(await git.addCoAuthorsToMessage(
        // note the lack of space after :
        'foo\n\nCo-Authored-By:Markus Olsson <niik@github.com>', coAuthors), spec_helpers.dedentJs`
            foo

            Co-Authored-By: Markus Olsson <niik@github.com>
            Co-Authored-By: Neha Batra <nerdneha@github.com>

          `);
      });
    });
    describe('checkoutSide', () => {
      it('is a no-op when no paths are provided', async () => {
        const workdir = await spec_helpers.cloneRepository();
        const git = await createTestStrategy(workdir);
        spyOn(git, 'exec').andCallThrough();
        await git.checkoutSide('ours', []);
        spec_helpers.assert.isFalse(git.exec.wasCalled);
      });
    });
    // Only needs to be tested on strategies that actually implement gpgExec
    describe('GPG signing', () => {
      let git;
      // eslint-disable-next-line jasmine/no-global-setup
      beforeEach(async () => {
        const workingDirPath = await spec_helpers.cloneRepository('multiple-commits');
        git = createTestStrategy(workingDirPath);
        spyOn(git, 'fetchCommitMessageTemplate').andReturn(null);
      });
      const operations = [{
        command: 'commit',
        progressiveTense: 'committing',
        usesPromptServerAlready: false,
        action: () => git.commit('message', {
          verbatim: true
        })
      }, {
        command: 'merge',
        progressiveTense: 'merging',
        usesPromptServerAlready: false,
        action: () => git.merge('some-branch')
      }, {
        command: 'pull',
        progressiveTense: 'pulling',
        usesPromptServerAlready: true,
        action: () => git.pull('origin', 'some-branch')
      }];
      const notCancelled = () => spec_helpers.assert.fail('', '', 'Unexpected operation cancel');
      const success = () => ({
        promise: Promise.resolve({
          stdout: '',
          stderr: '',
          exitCode: 0
        }),
        cancel: notCancelled
      });
      const gpgFailure = () => ({
        promise: Promise.resolve({
          stdout: '',
          stderr: 'stderr includes "gpg failed"',
          exitCode: 128
        }),
        cancel: notCancelled
      });
      operations.forEach(op => {
        it(`tries a ${op.command} without a GPG prompt first`, async () => {
          const execStub = spyOn(git, 'executeGitCommand');
          execStub.andReturn({
            promise: Promise.resolve({
              stdout: '',
              stderr: '',
              exitCode: 0
            }),
            cancel: notCancelled
          });
          await op.action();
          const [args, options] = execStub.argsForCall[0];
          assertGitConfigSetting(args, op.command, 'gpg.program', '.*gpg-wrapper\\.sh$');
          spec_helpers.assert.isUndefined(options.env.ATOM_GITHUB_GPG_PROMPT);
        });
        it(`retries and overrides gpg.program when ${op.progressiveTense}`, async () => {
          const execStub = spyOn(git, 'executeGitCommand');
          // Jasmine counts the call before running the fake.
          execStub.andCallFake(() => execStub.callCount === 1 ? gpgFailure() : success());
          await op.action();
          const [args, options] = execStub.argsForCall[1];
          assertGitConfigSetting(args, op.command, 'gpg.program', '.*gpg-wrapper\\.sh$');
          spec_helpers.assert.isDefined(options.env.ATOM_GITHUB_SOCK_ADDR);
          spec_helpers.assert.isDefined(options.env.ATOM_GITHUB_GPG_PROMPT);
        });
        if (!op.usesPromptServerAlready) {
          it(`retries a ${op.command} with a GitPromptServer and gpg.program when GPG signing fails`, async () => {
            const execStub = spyOn(git, 'executeGitCommand');
            execStub.andCallFake(() => execStub.callCount === 1 ? gpgFailure() : success());
            // Should not throw
            await op.action();
            const [args0, options0] = execStub.argsForCall[0];
            assertGitConfigSetting(args0, op.command, 'gpg.program', '.*gpg-wrapper\\.sh$');
            spec_helpers.assert.isUndefined(options0.env.ATOM_GITHUB_SOCK_ADDR);
            spec_helpers.assert.isUndefined(options0.env.ATOM_GITHUB_GPG_PROMPT);
            const [args1, options1] = execStub.argsForCall[1];
            assertGitConfigSetting(args1, op.command, 'gpg.program', '.*gpg-wrapper\\.sh$');
            spec_helpers.assert.isDefined(options1.env.ATOM_GITHUB_SOCK_ADDR);
            spec_helpers.assert.isDefined(options1.env.ATOM_GITHUB_GPG_PROMPT);
          });
        }
      });
    });
    describe('the built-in credential helper', () => {
      let git, originalEnv;
      beforeEach(async () => {
        const workingDirPath = await spec_helpers.cloneRepository('multiple-commits');
        git = createTestStrategy(workingDirPath, {
          prompt: Promise.resolve('')
        });
        originalEnv = {};
        ['PATH', 'DISPLAY', 'GIT_ASKPASS', 'SSH_ASKPASS', 'GIT_SSH_COMMAND'].forEach(varName => {
          originalEnv[varName] = process.env[varName];
        });
      });
      afterEach(() => {
        Object.keys(originalEnv).forEach(varName => {
          process.env[varName] = originalEnv[varName];
        });
      });
      const operations = [{
        command: 'fetch',
        progressiveTense: 'fetching',
        action: () => git.fetch('origin', 'some-branch')
      }, {
        command: 'pull',
        progressiveTense: 'pulling',
        action: () => git.pull('origin', 'some-branch')
      }, {
        command: 'push',
        progressiveTense: 'pushing',
        action: () => git.push('origin', 'some-branch')
      }, {
        command: 'clone',
        progressiveTense: 'cloning',
        action: () => git.clone('https://github.com/atom/github')
      }];
      const notCancelled = () => spec_helpers.assert.fail('', '', 'Unexpected operation cancel');
      operations.forEach(op => {
        it(`temporarily supplements credential.helper when ${op.progressiveTense}`, async () => {
          const execStub = spyOn(git, 'executeGitCommand');
          execStub.andReturn({
            promise: Promise.resolve({
              stdout: '',
              stderr: '',
              exitCode: 0
            }),
            cancel: notCancelled
          });
          if (op.configureStub) {
            op.configureStub(git);
          }
          delete process.env.DISPLAY;
          process.env.GIT_ASKPASS = '/some/git-askpass.sh';
          process.env.SSH_ASKPASS = '/some/ssh-askpass.sh';
          process.env.GIT_SSH_COMMAND = '/original/ssh-command';
          await op.action();
          const [args, options] = execStub.argsForCall[0];
          // Used by https remotes
          assertGitConfigSetting(args, op.command, 'credential.helper', '.*git-credential-atom\\.sh');
          // Used by SSH remotes
          spec_helpers.assert.match(options.env.DISPLAY, /^.+$/);
          spec_helpers.assert.match(options.env.SSH_ASKPASS, /git-askpass-atom\.sh$/);
          spec_helpers.assert.match(options.env.GIT_ASKPASS, /git-askpass-atom\.sh$/);
          if (process.platform === 'linux') {
            spec_helpers.assert.match(options.env.GIT_SSH_COMMAND, /linux-ssh-wrapper\.sh$/);
          }
          // Preserved environment variables for subprocesses
          spec_helpers.assert.equal(options.env.ATOM_GITHUB_ORIGINAL_GIT_ASKPASS, '/some/git-askpass.sh');
          spec_helpers.assert.equal(options.env.ATOM_GITHUB_ORIGINAL_SSH_ASKPASS, '/some/ssh-askpass.sh');
          spec_helpers.assert.equal(options.env.ATOM_GITHUB_ORIGINAL_GIT_SSH_COMMAND, '/original/ssh-command');
        });
      });
    });
    describe('createBlob({filePath})', () => {
      it('creates a blob for the file path specified and returns its sha', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        index.fs.writeFileSync(path.join(workingDirPath, 'a.txt'), 'qux\nfoo\nbar\n', 'utf8');
        const sha = await git.createBlob({
          filePath: 'a.txt'
        });
        spec_helpers.assert.equal(sha, 'c9f54222977c93ea17ba4a5a53c611fa7f1aaf56');
        const contents = await git.exec(['cat-file', '-p', sha]);
        spec_helpers.assert.equal(contents, 'qux\nfoo\nbar\n');
      });
      it('creates a blob for the stdin specified and returns its sha', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        const sha = await git.createBlob({
          stdin: 'foo\n'
        });
        spec_helpers.assert.equal(sha, '257cc5642cb1a054f08cc83f2d943e56fd3ebe99');
        const contents = await git.exec(['cat-file', '-p', sha]);
        spec_helpers.assert.equal(contents, 'foo\n');
      });
      it('propagates unexpected git errors from hash-object', async () => {
        const workingDirPath = await spec_helpers.cloneRepository();
        const git = createTestStrategy(workingDirPath);
        spyOn(git, 'exec').andCallFake(() => Promise.reject(new Error('shiiiit')));
        await spec_helpers.assert.isRejected(git.createBlob({
          filePath: 'a.txt'
        }), /shiiiit/);
      });
      it('rejects if neither file path or stdin are provided', async () => {
        const workingDirPath = await spec_helpers.cloneRepository();
        const git = createTestStrategy(workingDirPath);
        await spec_helpers.assert.isRejected(git.createBlob(), /Must supply file path or stdin/);
      });
    });
    describe('expandBlobToFile(absFilePath, sha)', () => {
      it('restores blob contents for sha to specified file path', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        const absFilePath = path.join(workingDirPath, 'a.txt');
        index.fs.writeFileSync(absFilePath, 'qux\nfoo\nbar\n', 'utf8');
        const sha = await git.createBlob({
          filePath: 'a.txt'
        });
        index.fs.writeFileSync(absFilePath, 'modifications', 'utf8');
        await git.expandBlobToFile(absFilePath, sha);
        spec_helpers.assert.equal(index.fs.readFileSync(absFilePath, 'utf8'), 'qux\nfoo\nbar\n');
      });
    });
    describe('getBlobContents(sha)', () => {
      it('returns blob contents for sha', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        const sha = await git.createBlob({
          stdin: 'foo\nbar\nbaz\n'
        });
        const contents = await git.getBlobContents(sha);
        spec_helpers.assert.equal(contents, 'foo\nbar\nbaz\n');
      });
    });
    describe('getFileMode(filePath)', () => {
      it('returns the file mode of the specified file', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        const absFilePath = path.join(workingDirPath, 'a.txt');
        index.fs.writeFileSync(absFilePath, 'qux\nfoo\nbar\n', 'utf8');
        spec_helpers.assert.equal(await git.getFileMode('a.txt'), '100644');
        await git.exec(['update-index', '--chmod=+x', 'a.txt']);
        spec_helpers.assert.equal(await git.getFileMode('a.txt'), '100755');
      });
      it('returns the file mode for untracked files', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        const absFilePath = path.join(workingDirPath, 'new-file.txt');
        index.fs.writeFileSync(absFilePath, 'qux\nfoo\nbar\n', 'utf8');
        const regularMode = (await index.fs.stat(absFilePath)).mode;
        const executableMode = regularMode | index.fs.constants.S_IXUSR; // eslint-disable-line no-bitwise
        spec_helpers.assert.equal(await git.getFileMode('new-file.txt'), '100644');
        index.fs.chmodSync(absFilePath, executableMode);
        const expectedFileMode = process.platform === 'win32' ? '100644' : '100755';
        spec_helpers.assert.equal(await git.getFileMode('new-file.txt'), expectedFileMode);
        const targetPath = path.join(workingDirPath, 'a.txt');
        const symlinkPath = path.join(workingDirPath, 'symlink.txt');
        index.fs.symlinkSync(targetPath, symlinkPath);
        spec_helpers.assert.equal(await git.getFileMode('symlink.txt'), '120000');
      });
      it('returns the file mode for symlink file', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('symlinks');
        const git = createTestStrategy(workingDirPath);
        spec_helpers.assert.equal(await git.getFileMode('symlink.txt'), '120000');
      });
    });
    describe('merging files', () => {
      describe('mergeFile(oursPath, commonBasePath, theirsPath, resultPath)', () => {
        it('merges ours/base/theirsPaths and writes to resultPath, returning {filePath, resultPath, conflicts}', async () => {
          const workingDirPath = await spec_helpers.cloneRepository('three-files');
          const git = createTestStrategy(workingDirPath);
          const aPath = path.join(workingDirPath, 'a.txt');
          const withoutConflictPath = path.join(workingDirPath, 'results-without-conflict.txt');
          const withConflictPath = path.join(workingDirPath, 'results-with-conflict.txt');
          // current and other paths are the same, so no conflicts
          const resultsWithoutConflict = await git.mergeFile('a.txt', 'b.txt', 'a.txt', 'results-without-conflict.txt');
          spec_helpers.assert.deepEqual(resultsWithoutConflict, {
            filePath: 'a.txt',
            resultPath: 'results-without-conflict.txt',
            conflict: false
          });
          spec_helpers.assert.equal(index.fs.readFileSync(withoutConflictPath, 'utf8'), index.fs.readFileSync(aPath, 'utf8'));
          // contents of current and other paths conflict
          const resultsWithConflict = await git.mergeFile('a.txt', 'b.txt', 'c.txt', 'results-with-conflict.txt');
          spec_helpers.assert.deepEqual(resultsWithConflict, {
            filePath: 'a.txt',
            resultPath: 'results-with-conflict.txt',
            conflict: true
          });
          const contents = index.fs.readFileSync(withConflictPath, 'utf8');
          spec_helpers.assert.isTrue(contents.includes('<<<<<<<'));
          spec_helpers.assert.isTrue(contents.includes('>>>>>>>'));
        });
        it('propagates unexpected git errors', async () => {
          const workingDirPath = await spec_helpers.cloneRepository('three-files');
          const git = createTestStrategy(workingDirPath);
          spyOn(git, 'exec').andCallFake(() => Promise.reject(new Error('ouch')));
          await spec_helpers.assert.isRejected(git.mergeFile('a.txt', 'b.txt', 'c.txt', 'result.txt'), /ouch/);
        });
      });
      describe('updateIndex(filePath, commonBaseSha, oursSha, theirsSha)', () => {
        it('updates the index to have the appropriate shas, retaining the original file mode', async () => {
          const workingDirPath = await spec_helpers.cloneRepository('three-files');
          const git = createTestStrategy(workingDirPath);
          const absFilePath = path.join(workingDirPath, 'a.txt');
          index.fs.writeFileSync(absFilePath, 'qux\nfoo\nbar\n', 'utf8');
          await git.exec(['update-index', '--chmod=+x', 'a.txt']);
          const commonBaseSha = '7f95a814cbd9b366c5dedb6d812536dfef2fffb7';
          const oursSha = '95d4c5b7b96b3eb0853f586576dc8b5ac54837e0';
          const theirsSha = '5da808cc8998a762ec2761f8be2338617f8f12d9';
          await git.writeMergeConflictToIndex('a.txt', commonBaseSha, oursSha, theirsSha);
          const index$1 = await git.exec(['ls-files', '--stage', '--', 'a.txt']);
          spec_helpers.assert.equal(index$1.trim(), spec_helpers.dedentJs`
            100755 ${commonBaseSha} 1\ta.txt
            100755 ${oursSha} 2\ta.txt
            100755 ${theirsSha} 3\ta.txt
          `);
        });
        it('handles the case when oursSha, commonBaseSha, or theirsSha is null', async () => {
          const workingDirPath = await spec_helpers.cloneRepository('three-files');
          const git = createTestStrategy(workingDirPath);
          const absFilePath = path.join(workingDirPath, 'a.txt');
          index.fs.writeFileSync(absFilePath, 'qux\nfoo\nbar\n', 'utf8');
          await git.exec(['update-index', '--chmod=+x', 'a.txt']);
          const commonBaseSha = '7f95a814cbd9b366c5dedb6d812536dfef2fffb7';
          const oursSha = '95d4c5b7b96b3eb0853f586576dc8b5ac54837e0';
          const theirsSha = '5da808cc8998a762ec2761f8be2338617f8f12d9';
          await git.writeMergeConflictToIndex('a.txt', commonBaseSha, null, theirsSha);
          let index$1 = await git.exec(['ls-files', '--stage', '--', 'a.txt']);
          spec_helpers.assert.equal(index$1.trim(), spec_helpers.dedentJs`
            100755 ${commonBaseSha} 1\ta.txt
            100755 ${theirsSha} 3\ta.txt
          `);
          await git.writeMergeConflictToIndex('a.txt', commonBaseSha, oursSha, null);
          index$1 = await git.exec(['ls-files', '--stage', '--', 'a.txt']);
          spec_helpers.assert.equal(index$1.trim(), spec_helpers.dedentJs`
            100755 ${commonBaseSha} 1\ta.txt
            100755 ${oursSha} 2\ta.txt
          `);
          await git.writeMergeConflictToIndex('a.txt', null, oursSha, theirsSha);
          index$1 = await git.exec(['ls-files', '--stage', '--', 'a.txt']);
          spec_helpers.assert.equal(index$1.trim(), spec_helpers.dedentJs`
            100755 ${oursSha} 2\ta.txt
            100755 ${theirsSha} 3\ta.txt
          `);
        });
      });
    });
    describe('executeGitCommand', () => {
      it('runs git in the worker when it is available, and in process otherwise', async () => {
        if (process.env.ATOM_GITHUB_INLINE_GIT_EXEC) return;
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workingDirPath);
        const worker = lib_gitWorker.getInstance();
        const isAvailable = spyOn(worker, 'isAvailable');
        const exec = spyOn(dugite.GitProcess, 'exec');
        const request = spyOn(worker, 'request').andReturn({
          promise: Promise.resolve(),
          cancel: () => Promise.resolve()
        });
        isAvailable.andReturn(false);
        git.executeGitCommand([], {});
        spec_helpers.assert.equal(exec.callCount, 1);
        spec_helpers.assert.equal(request.callCount, 0);
        isAvailable.andReturn(true);
        git.executeGitCommand([], {});
        spec_helpers.assert.equal(exec.callCount, 1);
        spec_helpers.assert.equal(request.callCount, 1);
        isAvailable.andReturn(false);
        git.executeGitCommand([], {});
        spec_helpers.assert.equal(exec.callCount, 2);
        spec_helpers.assert.equal(request.callCount, 1);
      });
    });
    describe('https authentication', () => {
      const envKeys = ['SSH_ASKPASS', 'GIT_ASKPASS'];
      let preserved;
      let servers = [];
      afterEach(() => {
        for (const server of servers.splice(0)) server.close();
      });
      beforeEach(() => {
        preserved = {};
        for (let i = 0; i < envKeys.length; i++) {
          const key = envKeys[i];
          preserved[key] = process.env[key];
        }
        process.env.SSH_ASKPASS = '';
        process.env.GIT_ASKPASS = '';
      });
      afterEach(() => {
        for (let i = 0; i < envKeys.length; i++) {
          const key = envKeys[i];
          process.env[key] = preserved[key];
        }
      });
      async function withHttpRemote(options) {
        const workdir = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workdir, options);
        const uploadPackAdvertisement = '001e# service=git-upload-pack\n' + '0000' + '005a66d11860af6d28eb38349ef83de475597cb0e8b4 HEAD\0multi_ack symref=HEAD:refs/heads/master\n' + '003f66d11860af6d28eb38349ef83de475597cb0e8b4 refs/heads/master\n' + '0000';
        // Scripted like the original's hock server: one 401 challenge, one
        // success for the accepted credentials (me:open-sesame), then 400.
        let challenged = false;
        let accepted = false;
        const server = http.createServer((req, res) => {
          if (req.url !== '/some/repo.git/info/refs?service=git-upload-pack') {
            res.writeHead(404).end();
          } else if (!accepted && req.headers.authorization === 'Basic bWU6b3Blbi1zZXNhbWU=') {
            accepted = true;
            res.writeHead(200, {
              'Content-Type': 'application/x-git-upload-pack-advertisement'
            });
            res.end(uploadPackAdvertisement);
          } else if (!challenged) {
            challenged = true;
            res.writeHead(401, {
              'WWW-Authenticate': 'Basic realm="SomeRealm"'
            }).end();
          } else {
            res.writeHead(400).end();
          }
        });
        servers.push(server);
        return new Promise(resolve => {
          server.listen(0, '127.0.0.1', async () => {
            const {
              address,
              port
            } = server.address();
            await git.setConfig('remote.mock.url', `http://${address}:${port}/some/repo.git`);
            await git.setConfig('remote.mock.fetch', '+refs/heads/*:refs/remotes/origin/*');
            resolve(git);
          });
        });
      }
      it('prompts for authentication data through Atom', async () => {
        let query = null;
        const git = await withHttpRemote({
          prompt: q => {
            query = q;
            return Promise.resolve({
              username: 'me',
              password: 'open-sesame'
            });
          }
        });
        await git.fetch('mock', 'master');
        spec_helpers.assert.match(query.prompt, /^Please enter your credentials for http:\/\/(::|127\.0\.0\.1):[0-9]{0,5}/);
        spec_helpers.assert.isTrue(query.includeUsername);
      });
      it('fails the command on authentication failure', async () => {
        let query = null;
        const git = await withHttpRemote({
          prompt: q => {
            query = q;
            return Promise.resolve({
              username: 'me',
              password: 'whoops'
            });
          }
        });
        await spec_helpers.assert.isRejected(git.fetch('mock', 'master'));
        spec_helpers.assert.match(query.prompt, /^Please enter your credentials for http:\/\/(::|127\.0\.0\.1):[0-9]{0,5}/);
        spec_helpers.assert.isTrue(query.includeUsername);
      });
      it('fails the command on dialog cancel', async () => {
        if (process.env.ATOM_GITHUB_INLINE_GIT_EXEC) {
          this.skip();
          return;
        }
        let query = null;
        const git = await withHttpRemote({
          prompt: q => {
            query = q;
            return Promise.reject(new Error('nevermind'));
          }
        });
        await git.fetch('mock', 'master');
        spec_helpers.assert.match(query.prompt, /^Please enter your credentials for http:\/\/(::|127\.0\.0\.1):[0-9]{0,5}/);
        spec_helpers.assert.isTrue(query.includeUsername);
      });
      it('prefers user-configured credential helpers if present', async () => {
        let query = null;
        const git = await withHttpRemote({
          prompt: q => {
            query = q;
            return Promise.resolve();
          }
        });
        await git.setConfig('credential.helper', lib_helpers.normalizeGitHelperPath(spec_helpers.getFixturePath('scripts', 'credential-helper-success.sh')));
        await git.fetch('mock', 'master');
        spec_helpers.assert.isNull(query);
      });
      it('falls back to Atom credential prompts if credential helpers are present but fail', async () => {
        let query = null;
        const git = await withHttpRemote({
          prompt: q => {
            query = q;
            return Promise.resolve({
              username: 'me',
              password: 'open-sesame'
            });
          }
        });
        await git.setConfig('credential.helper', lib_helpers.normalizeGitHelperPath(spec_helpers.getFixturePath('scripts', 'credential-helper-notfound.sh')));
        await git.fetch('mock', 'master');
        spec_helpers.assert.match(query.prompt, /^Please enter your credentials for http:\/\/127\.0\.0\.1:[0-9]{0,5}/);
        spec_helpers.assert.isTrue(query.includeUsername);
      });
      it('falls back to Atom credential prompts if credential helpers are present but explode', async () => {
        let query = null;
        const git = await withHttpRemote({
          prompt: q => {
            query = q;
            return Promise.resolve({
              username: 'me',
              password: 'open-sesame'
            });
          }
        });
        await git.setConfig('credential.helper', lib_helpers.normalizeGitHelperPath(spec_helpers.getFixturePath('scripts', 'credential-helper-kaboom.sh')));
        await git.fetch('mock', 'master');
        spec_helpers.assert.match(query.prompt, /^Please enter your credentials for http:\/\/127\.0\.0\.1:[0-9]{0,5}/);
        spec_helpers.assert.isTrue(query.includeUsername);
      });
    });
    describe('ssh authentication', () => {
      const envKeys = ['GIT_SSH_COMMAND', 'SSH_AUTH_SOCK', 'SSH_ASKPASS', 'GIT_ASKPASS'];
      let preserved;
      beforeEach(() => {
        preserved = {};
        for (let i = 0; i < envKeys.length; i++) {
          const key = envKeys[i];
          preserved[key] = process.env[key];
        }
        delete process.env.SSH_AUTH_SOCK;
        process.env.SSH_ASKPASS = '';
        process.env.GIT_ASKPASS = '';
      });
      afterEach(() => {
        for (let i = 0; i < envKeys.length; i++) {
          const key = envKeys[i];
          process.env[key] = preserved[key];
        }
      });
      async function withSSHRemote(options) {
        const workdir = await spec_helpers.cloneRepository('three-files');
        const git = createTestStrategy(workdir, options);
        await git.setConfig('remote.mock.url', 'git@github.com:atom/nope.git');
        await git.setConfig('remote.mock.fetch', '+refs/heads/*:refs/remotes/origin/*');
        // Append ' #' to ensure the script is run with sh on Windows.
        // https://github.com/git/git/blob/027a3b943b444a3e3a76f9a89803fc10245b858f/run-command.c#L196-L221
        process.env.GIT_SSH_COMMAND = lib_helpers.normalizeGitHelperPath(spec_helpers.getFixturePath('scripts', 'ssh-remote.sh')) + ' #';
        process.env.GIT_SSH_VARIANT = 'simple';
        return git;
      }
      it('prompts for an SSH password through Atom', async () => {
        let query = null;
        const git = await withSSHRemote({
          prompt: q => {
            query = q;
            return Promise.resolve({
              password: 'friend'
            });
          }
        });
        await git.fetch('mock', 'master');
        spec_helpers.assert.equal(query.prompt, 'Speak friend and enter');
        spec_helpers.assert.isFalse(query.includeUsername);
      });
      it('fails the command on authentication failure', async () => {
        let query = null;
        const git = await withSSHRemote({
          prompt: q => {
            query = q;
            return Promise.resolve({
              password: 'let me in damnit'
            });
          }
        });
        await spec_helpers.assert.isRejected(git.fetch('mock', 'master'));
        spec_helpers.assert.equal(query.prompt, 'Speak friend and enter');
        spec_helpers.assert.isFalse(query.includeUsername);
      });
      it('fails the command on dialog cancel', async () => {
        let query = null;
        const git = await withSSHRemote({
          prompt: q => {
            query = q;
            return Promise.reject(new Error('nah'));
          }
        });
        await git.fetch('mock', 'master').catch(() => {});
        spec_helpers.assert.equal(query.prompt, 'Speak friend and enter');
        spec_helpers.assert.isFalse(query.includeUsername);
      });
      it('prefers a user-configured SSH_ASKPASS if present', async () => {
        let query = null;
        const git = await withSSHRemote({
          prompt: q => {
            query = q;
            return Promise.resolve({
              password: 'BZZT'
            });
          }
        });
        process.env.SSH_ASKPASS = lib_helpers.normalizeGitHelperPath(spec_helpers.getFixturePath('scripts', 'askpass-success.sh'));
        await git.fetch('mock', 'master');
        spec_helpers.assert.isNull(query);
      });
      it('falls back to Atom credential prompts if SSH_ASKPASS is present but goes boom', async () => {
        let query = null;
        const git = await withSSHRemote({
          prompt: q => {
            query = q;
            return Promise.resolve({
              password: 'friend'
            });
          }
        });
        process.env.SSH_ASKPASS = lib_helpers.normalizeGitHelperPath(spec_helpers.getFixturePath('scripts', 'askpass-kaboom.sh'));
        await git.fetch('mock', 'master');
        spec_helpers.assert.equal(query.prompt, 'Speak friend and enter');
        spec_helpers.assert.isFalse(query.includeUsername);
      });
    });
  });
});
function assertGitConfigSetting(args, command, settingName, valuePattern = '.*$') {
  const commandIndex = args.indexOf(command);
  spec_helpers.assert.notEqual(commandIndex, -1, `${command} not found in exec arguments ${args.join(' ')}`);
  const settingNamePattern = settingName.replace(/[.\\()[\]{}+*^$]/, '\\$&');
  const valueRx = new RegExp(`^${settingNamePattern}=${valuePattern}`);
  for (let i = 0; i < commandIndex; i++) {
    if (args[i] === '-c' && valueRx.test(args[i + 1] || '')) {
      return;
    }
  }
  spec_helpers.assert.fail('', '', `Setting ${settingName} not found in exec arguments ${args.join(' ')}`);
}
