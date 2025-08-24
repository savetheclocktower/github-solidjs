import { FilesystemChangeEvent } from 'atom';
import { Emitter } from 'event-kit';
import fs from 'fs-extra';
import path from 'path';

import GitShellOutStrategy, {
  GitError,
  LargeRepoError
} from '../../git-shell-out-strategy';
import { filePathEndsWith } from '../../helpers';
import Author, { AbstractAuthor } from '../author';
import Branch, { AbstractBranch, NULL_BRANCH } from '../branch';
import BranchSet from '../branch-set';
import Commit from '../commit';
import DiscardHistory, { SerializedDiscardHistory } from '../discard-history';
import { HistorySnapshotWithFilePath } from '../discard-history-stores';
import OperationStates from '../operation-states';
import { buildFilePatch, buildMultiFilePatch } from '../patch';
import { BuildFilePatchOptions } from '../patch/builder';
import MultiFilePatch from '../patch/multi-file-patch';
import PatchBuffer from '../patch/patch-buffer';
import Remote, { AbstractRemote } from '../remote';
import RemoteSet from '../remote-set';
import Repository from '../repository';
import { FOCUS } from '../workspace-change-observer';

import { AbstractCacheKey, CacheKey, GroupKey, Keys } from './cache/keys';
import State, { StatusBundle, StatusCode, StatusName } from './state';

/**
 * State used when the working directory contains a valid git repository and
 * can be interacted with. Performs actual git operations, caching the results,
 * and broadcasts `onDidUpdate` events when write actions are performed.
 */
export default class Present extends State {
  cache: Cache = new Cache();
  discardHistory: DiscardHistory;
  operationStates: OperationStates;

  commitMessage: string = '';
  commitMessageTemplate: string | null = '';

  constructor(repository: Repository, history?: SerializedDiscardHistory) {
    super(repository);

    this.discardHistory = new DiscardHistory(
      this.createBlob.bind(this),
      this.expandBlobToFile.bind(this),
      this.mergeFile.bind(this),
      // The fact that we're in the `Present` state is proof that this will
      // return a string rather than `null`.
      this.workdir()!,
      { maxHistoryLength: 60 }
    );

    this.operationStates = new OperationStates({
      didUpdate: this.didUpdate.bind(this)
    });

    this.fetchInitialMessage();

    if (history) {
      this.discardHistory.updateHistory(history);
    }
  }

  async setCommitMessage(
    message: string,
    { suppressUpdate = false }: { suppressUpdate?: boolean } = {}
  ) {
    this.commitMessage = message;
    if (!suppressUpdate) {
      this.didUpdate();
    }
  }

  async start() {
    await super.start();
  }

  setCommitMessageTemplate(template: string) {
    this.commitMessageTemplate = template;
  }

  async fetchInitialMessage() {
    const mergeMessage = await this.repository.getMergeMessage();
    const template = await this.fetchCommitMessageTemplate();
    if (template) {
      this.commitMessageTemplate = template;
    }
    if (mergeMessage) {
      this.setCommitMessage(mergeMessage);
    } else if (template) {
      this.setCommitMessage(template);
    }
  }

  getCommitMessage() {
    return this.commitMessage;
  }

  async fetchCommitMessageTemplate(): Promise<string> {
    return (await this.git().fetchCommitMessageTemplate()) ?? '';
  }

  getOperationStates() {
    return this.operationStates;
  }

  isPresent() {
    return true;
  }

  async destroy() {
    this.cache.destroy();
    super.destroy();
  }

  showStatusBarTiles() {
    return true;
  }

  isPublishable() {
    return true;
  }

  acceptInvalidation(
    spec: () => AbstractCacheKey[],
    { globally }: { globally?: boolean } = {}
  ) {
    this.cache.invalidate(spec());
    this.didUpdate();
    if (globally) {
      this.didGloballyInvalidate(spec);
    }
  }

  // TODO: Typedefs for filesystem change events
  invalidateCacheAfterFilesystemChange(events: any) {
    let workdir = this.workdir();
    if (!workdir) return;
    const paths = events.map((e: any) => e.special || e.path);
    const keys = new Set<CacheKey | GroupKey>();
    for (let i = 0; i < paths.length; i++) {
      const fullPath = paths[i];

      if (fullPath === FOCUS) {
        keys.add(Keys.statusBundle);
        for (const k of Keys.filePatch.eachWithOpts({ staged: false })) {
          keys.add(k);
        }
        continue;
      }

      const includes = (...segments: string[]) =>
        fullPath.includes(path.join(...segments));

      if (filePathEndsWith(fullPath, '.git', 'index')) {
        keys.add(Keys.stagedChanges);
        keys.add(Keys.filePatch.all);
        keys.add(Keys.index.all);
        keys.add(Keys.statusBundle);
        continue;
      }

      if (filePathEndsWith(fullPath, '.git', 'HEAD')) {
        keys.add(Keys.branches);
        keys.add(Keys.lastCommit);
        keys.add(Keys.recentCommits);
        keys.add(Keys.statusBundle);
        keys.add(Keys.headDescription);
        keys.add(Keys.authors);
        continue;
      }

      if (includes('.git', 'refs', 'heads')) {
        keys.add(Keys.branches);
        keys.add(Keys.lastCommit);
        keys.add(Keys.recentCommits);
        keys.add(Keys.headDescription);
        keys.add(Keys.authors);
        continue;
      }

      if (includes('.git', 'refs', 'remotes')) {
        keys.add(Keys.remotes);
        keys.add(Keys.statusBundle);
        keys.add(Keys.headDescription);
        continue;
      }

      if (filePathEndsWith(fullPath, '.git', 'config')) {
        keys.add(Keys.remotes);
        keys.add(Keys.config.all);
        keys.add(Keys.statusBundle);
        continue;
      }

      // File change within the working directory
      const relativePath = path.relative(workdir, fullPath);
      let cacheKeys = Keys.filePatch.eachWithFileOpts(
        [relativePath],
        [{ staged: false }]
      );
      for (const key of cacheKeys) {
        keys.add(key);
      }
      keys.add(Keys.statusBundle);
    }

    /* istanbul ignore else */
    if (keys.size > 0) {
      this.cache.invalidate(Array.from(keys));
      this.didUpdate();
    }
  }

  isCommitMessageClean() {
    if (this.commitMessage.trim() === '') {
      return true;
    } else if (this.commitMessageTemplate) {
      return this.commitMessage === this.commitMessageTemplate;
    }
    return false;
  }

  async updateCommitMessageAfterFileSystemChange(
    events: FilesystemChangeEvent
  ) {
    for (let i = 0; i < events.length; i++) {
      const event = events[i];
      if (!event.path) continue;

      if (filePathEndsWith(event.path, '.git', 'MERGE_HEAD')) {
        if (event.action === 'created') {
          if (this.isCommitMessageClean()) {
            let mergeMessage = await this.repository.getMergeMessage();
            this.setCommitMessage(mergeMessage ?? '');
          }
        } else if (event.action === 'deleted') {
          this.setCommitMessage(this.commitMessageTemplate || '');
        }
      }

      if (filePathEndsWith(event.path, '.git', 'config')) {
        // This won't catch changes made to the template file itself…
        const template = await this.fetchCommitMessageTemplate();
        if (template === null) {
          this.setCommitMessage('');
        } else if (this.commitMessageTemplate !== template) {
          this.setCommitMessage(template);
        }
        this.setCommitMessageTemplate(template);
      }
    }
  }

  observeFilesystemChange(events: FilesystemChangeEvent) {
    this.invalidateCacheAfterFilesystemChange(events);
    this.updateCommitMessageAfterFileSystemChange(events);
  }

  refresh() {
    this.cache.clear();
    this.didUpdate();
  }

  init() {
    return super.init().catch((e) => {
      e.stdErr = 'This directory already contains a git repository';
      return Promise.reject(e);
    });
  }

  clone() {
    return super.clone().catch((e) => {
      e.stdErr = 'This directory already contains a git repository';
      return Promise.reject(e);
    });
  }

  // GIT OPERATIONS
  // ==============

  // Staging and unstaging

  stageFiles(paths: string[]) {
    return this.invalidate(
      () => Keys.cacheOperationKeys(paths),
      () => this.git().stageFiles(paths)
    );
  }

  unstageFiles(paths: string[]) {
    return this.invalidate(
      () => Keys.cacheOperationKeys(paths),
      () => this.git().unstageFiles(paths)
    );
  }

  stageFilesFromParentCommit(paths: string[]) {
    return this.invalidate(
      () => Keys.cacheOperationKeys(paths),
      () => this.git().unstageFiles(paths, 'HEAD~')
    );
  }

  stageFileModeChange(filePath: string, fileMode: string) {
    return this.invalidate(
      () => Keys.cacheOperationKeys([filePath]),
      () => this.git().stageFileModeChange(filePath, fileMode)
    );
  }

  stageFileSymlinkChange(filePath: string) {
    return this.invalidate(
      () => Keys.cacheOperationKeys([filePath]),
      () => this.git().stageFileSymlinkChange(filePath)
    );
  }

  applyPatchToIndex(multiFilePatch: MultiFilePatch) {
    return this.invalidate(
      () => Keys.cacheOperationKeys(Array.from(multiFilePatch.getPathSet())),
      () => {
        const patchStr = multiFilePatch.toString();
        return this.git().applyPatch(patchStr, { index: true });
      }
    );
  }

  applyPatchToWorkdir(multiFilePatch: MultiFilePatch) {
    return this.invalidate(
      () => Keys.workdirOperationKeys(Array.from(multiFilePatch.getPathSet())),
      () => {
        const patchStr = multiFilePatch.toString();
        return this.git().applyPatch(patchStr);
      }
    );
  }

  // Committing

  commit(
    message: string,
    options: {
      verbatim?: boolean;
      coAuthors?: AbstractAuthor[];
      amend?: boolean;
      allowEmpty?: boolean;
    } = {}
  ) {
    return this.invalidate(
      Keys.headOperationKeys,
      // eslint-disable-next-line no-shadow
      () =>
        this.executePipelineAction<
          Promise<void>,
          [string, Parameters<GitShellOutStrategy['commit']>[1]]
        >(
          'COMMIT',
          async (message, options = {}) => {
            const coAuthors = options.coAuthors ?? [];
            const opts: Parameters<GitShellOutStrategy['commit']>[1] = {
              ...options,
              coAuthors
            };

            await this.git().commit(message, opts);

            // Collect commit metadata metrics
            // note: in GitShellOutStrategy we have counters for all git commands, including `commit`, but here we have
            //       access to additional metadata (unstaged file count) so it makes sense to collect commit events here
            const { unstagedFiles, mergeConflictFiles } =
              await this.getStatusesForChangedFiles();
            const unstagedCount = Object.keys({
              ...unstagedFiles,
              ...mergeConflictFiles
            }).length;
          },
          message,
          options
        )
    );
  }

  // Merging

  merge(branchName: string) {
    return this.invalidate(
      () => [...Keys.headOperationKeys(), Keys.index.all, Keys.headDescription],
      () => this.git().merge(branchName)
    );
  }

  abortMerge() {
    return this.invalidate(
      () => [
        Keys.statusBundle,
        Keys.stagedChanges,
        Keys.filePatch.all,
        Keys.index.all
      ],
      async () => {
        await this.git().abortMerge();
        this.setCommitMessage(this.commitMessageTemplate || '');
      }
    );
  }

  checkoutSide(side: string, paths: string[]) {
    return this.git().checkoutSide(side, paths);
  }

  mergeFile(
    oursPath: string,
    commonBasePath: string,
    theirsPath: string,
    resultPath: string
  ) {
    return this.git().mergeFile(
      oursPath,
      commonBasePath,
      theirsPath,
      resultPath
    );
  }

  writeMergeConflictToIndex(
    filePath: string,
    commonBaseSha: string,
    oursSha: string,
    theirsSha: string
  ) {
    return this.invalidate(
      () => [
        Keys.statusBundle,
        Keys.stagedChanges,
        ...Keys.filePatch.eachWithFileOpts(
          [filePath],
          [{ staged: false }, { staged: true }]
        ),
        Keys.index.oneWith(filePath)
      ],
      () =>
        this.git().writeMergeConflictToIndex(
          filePath,
          commonBaseSha,
          oursSha,
          theirsSha
        )
    );
  }

  // Checkout

  checkout(
    revision: string,
    options: {
      createNew?: boolean;
      startPoint?: string;
      track?: boolean;
    } = {}
  ) {
    return this.invalidate(
      () => [
        Keys.stagedChanges,
        Keys.lastCommit,
        Keys.recentCommits,
        Keys.authors,
        Keys.statusBundle,
        Keys.index.all,
        ...Keys.filePatch.eachWithOpts({ staged: true }),
        Keys.filePatch.allAgainstNonHead,
        Keys.headDescription,
        Keys.branches
      ],
      // eslint-disable-next-line no-shadow
      () =>
        this.executePipelineAction(
          'CHECKOUT',
          (
            revision: string,
            options: {
              createNew?: boolean;
              track?: boolean;
              startPoint?: string;
            } = {}
          ) => {
            return this.git().checkout(revision, options);
          },
          revision,
          options
        )
    );
  }

  checkoutPathsAtRevision(paths: string[], revision: string = 'HEAD') {
    return this.invalidate(
      () => [
        Keys.statusBundle,
        Keys.stagedChanges,
        ...paths.map((fileName) => Keys.index.oneWith(fileName)),
        ...Keys.filePatch.eachWithFileOpts(paths, [{ staged: true }]),
        ...Keys.filePatch.eachNonHeadWithFiles(paths)
      ],
      () => this.git().checkoutFiles(paths, revision)
    );
  }

  // Reset

  undoLastCommit() {
    return this.invalidate(
      () => [
        Keys.stagedChanges,
        Keys.lastCommit,
        Keys.recentCommits,
        Keys.authors,
        Keys.statusBundle,
        Keys.index.all,
        ...Keys.filePatch.eachWithOpts({ staged: true }),
        Keys.headDescription
      ],
      async () => {
        try {
          await this.git().reset('soft', 'HEAD~');
        } catch (e) {
          if (!GitError.is(e)) throw e;
          if (/unknown revision/.test(e.stdErr)) {
            // Initial commit
            await this.git().deleteRef('HEAD');
          } else {
            throw e;
          }
        }
      }
    );
  }

  // Remote interactions

  fetch(branchName: string, options: { remoteName?: string } = {}) {
    return this.invalidate(
      () => [Keys.statusBundle, Keys.headDescription],
      () =>
        this.executePipelineAction(
          'FETCH',
          async (branchName: string) => {
            let finalRemoteName = options.remoteName;
            if (!finalRemoteName) {
              const remote = await this.getRemoteForBranch(branchName);
              if (!remote?.isPresent()) return null;
              finalRemoteName = remote.getName();
            }
            return this.git().fetch(finalRemoteName, branchName);
          },
          branchName
        )
    );
  }

  pull(
    branchName: string,
    options: {
      remoteName?: string;
      refSpec?: string;
      ffOnly?: boolean;
    } = {}
  ) {
    return this.invalidate(
      () => [
        ...Keys.headOperationKeys(),
        Keys.index.all,
        Keys.headDescription,
        Keys.branches
      ],
      // eslint-disable-next-line no-shadow
      () =>
        this.executePipelineAction(
          'PULL',
          async (branchName: string) => {
            let finalRemoteName = options.remoteName;
            if (!finalRemoteName) {
              const remote = await this.getRemoteForBranch(branchName);
              if (!remote?.isPresent()) return null;
              finalRemoteName = remote.getName();
            }
            return this.git().pull(finalRemoteName, branchName, options);
          },
          branchName
        )
    );
  }

  push(
    branchName: string,
    options: {
      refSpec?: string;
      ffOnly?: boolean;
      setUpstream?: boolean;
      force?: boolean;
      remote?: AbstractRemote;
    } = {}
  ) {
    return this.invalidate(
      () => {
        const keys = [Keys.statusBundle, Keys.headDescription];

        if (options.setUpstream) {
          keys.push(Keys.branches);
          keys.push(
            ...Keys.config.eachWithSetting(`branch.${branchName}.remote`)
          );
        }

        return keys;
      },
      // eslint-disable-next-line no-shadow
      () =>
        this.executePipelineAction(
          'PUSH',
          async (
            branchName: string,
            options: {
              refSpec?: string;
              ffOnly?: boolean;
              setUpstream?: boolean;
              force?: boolean;
              remote?: AbstractRemote;
            }
          ) => {
            const remote =
              options.remote || (await this.getRemoteForBranch(branchName));
            if (!remote) throw new GitError('Unable to obtain Remote', {});
            return this.git().push(
              remote.getNameOr('origin'),
              branchName,
              options
            );
          },
          branchName,
          options
        )
    );
  }

  // Configuration

  setConfig(
    setting: string,
    value: string,
    options: { replaceAll?: boolean; global?: boolean } = {}
  ) {
    return this.invalidate(
      () => Keys.config.eachWithSetting(setting),
      () => this.git().setConfig(setting, value, options),
      { globally: options.global }
    );
  }

  unsetConfig(setting: string) {
    return this.invalidate(
      () => Keys.config.eachWithSetting(setting),
      () => this.git().unsetConfig(setting)
    );
  }

  // Direct blob interactions

  createBlob(options: { filePath?: string; stdin?: string } = {}) {
    return this.git().createBlob(options);
  }

  expandBlobToFile(absFilePath: string, sha: string) {
    return this.git().expandBlobToFile(absFilePath, sha);
  }

  // Discard history

  createDiscardHistoryBlob() {
    return this.discardHistory.createHistoryBlob();
  }

  async updateDiscardHistory() {
    const history = await this.loadHistoryPayload();
    this.discardHistory.updateHistory(history);
  }

  async storeBeforeAndAfterBlobs(
    filePaths: string[],
    isSafe: () => boolean | Promise<boolean>,
    destructiveAction: () => unknown,
    partialDiscardFilePath: string | null = null
  ) {
    const snapshots = await this.discardHistory.storeBeforeAndAfterBlobs(
      filePaths,
      isSafe,
      destructiveAction,
      partialDiscardFilePath
    );
    /* istanbul ignore else */
    if (snapshots) {
      await this.saveDiscardHistory();
    }
    return snapshots;
  }

  async restoreLastDiscardInTempFiles(
    isSafe: () => boolean,
    partialDiscardFilePath: string | null = null
  ) {
    return await this.discardHistory.restoreLastDiscardInTempFiles(
      isSafe,
      partialDiscardFilePath
    );
  }

  async popDiscardHistory(partialDiscardFilePath: string | null = null) {
    const removed = await this.discardHistory.popHistory(
      partialDiscardFilePath
    );
    if (removed) {
      await this.saveDiscardHistory();
    }
  }

  clearDiscardHistory(partialDiscardFilePath = null) {
    this.discardHistory.clearHistory(partialDiscardFilePath);
    return this.saveDiscardHistory();
  }

  discardWorkDirChangesForPaths(paths: string[]) {
    return this.invalidate(
      () => [
        Keys.statusBundle,
        ...paths.map((filePath) =>
          Keys.filePatch.oneWith(filePath, { staged: false })
        ),
        ...Keys.filePatch.eachNonHeadWithFiles(paths)
      ],
      async () => {
        const untrackedFiles = await this.git().getUntrackedFiles();
        const [filesToRemove, filesToCheckout] = partition(paths, (f) =>
          untrackedFiles.includes(f)
        );
        await this.git().checkoutFiles(filesToCheckout);
        await Promise.all(
          filesToRemove.map((filePath) => {
            const absPath = path.join(this.workdir(), filePath);
            return fs.remove(absPath);
          })
        );
      }
    );
  }

  // ACCESSORS
  // =========

  // Index queries

  getStatusBundle(): Promise<StatusBundle> {
    return this.cache.getOrSet<StatusBundle>(Keys.statusBundle, async () => {
      try {
        const bundle = (await this.git().getStatusBundle()) as StatusBundle;
        const results = await this.formatChangedFiles(bundle);
        results.branch = bundle.branch;
        return results;
      } catch (err) {
        if (err instanceof LargeRepoError) {
          this.transitionTo('TooLarge');
          return {
            branch: {
              oid: null,
              head: null,
              upstream: null,
              aheadBehind: {
                ahead: null,
                behind: null
              }
            },
            stagedFiles: {},
            unstagedFiles: {},
            mergeConflictFiles: {}
          } satisfies StatusBundle;
        } else {
          throw err;
        }
      }
    });
  }

  async formatChangedFiles({
    changedEntries,
    untrackedEntries,
    renamedEntries,
    unmergedEntries
  }: StatusBundle): Promise<StatusBundle> {
    const statusMap: Record<StatusCode, StatusName> = {
      A: 'added',
      M: 'modified',
      D: 'deleted',
      U: 'modified',
      T: 'typechange',
      // Added for completeness, but these are unusual cases that we handle
      // specially below.
      R: 'added',
      C: 'added'
    };

    const stagedFiles: Record<string, StatusName> = {};
    const unstagedFiles: Record<string, StatusName> = {};
    const mergeConflictFiles: Record<
      string,
      {
        ours: StatusName;
        theirs: StatusName;
        file: string;
      }
    > = {};

    (changedEntries ?? []).forEach((entry) => {
      if (entry.stagedStatus) {
        stagedFiles[entry.filePath] = statusMap[entry.stagedStatus];
      }
      if (entry.unstagedStatus) {
        unstagedFiles[entry.filePath] = statusMap[entry.unstagedStatus];
      }
    });

    (untrackedEntries ?? []).forEach((entry) => {
      unstagedFiles[entry.filePath] = statusMap.A;
    });

    (renamedEntries ?? []).forEach((entry) => {
      if (entry.stagedStatus === 'R') {
        stagedFiles[entry.filePath] = statusMap.A;
        stagedFiles[entry.origFilePath] = statusMap.D;
      }
      if (entry.unstagedStatus === 'R') {
        unstagedFiles[entry.filePath] = statusMap.A;
        unstagedFiles[entry.origFilePath] = statusMap.D;
      }
      if (entry.stagedStatus === 'C') {
        stagedFiles[entry.filePath] = statusMap.A;
      }
      if (entry.unstagedStatus === 'C') {
        unstagedFiles[entry.filePath] = statusMap.A;
      }
    });

    let statusToHead;

    for (let i = 0; i < (unmergedEntries ?? []).length; i++) {
      const { stagedStatus, unstagedStatus, filePath } = unmergedEntries![i];
      if (
        stagedStatus === 'U' ||
        unstagedStatus === 'U' ||
        (stagedStatus === 'A' && unstagedStatus === 'A')
      ) {
        // Skipping this check here because we only run a single `await`
        // and we only run it in the main, synchronous body of the for loop.
        // eslint-disable-next-line no-await-in-loop
        if (!statusToHead) {
          statusToHead = await this.git().diffFileStatus({ target: 'HEAD' });
        }
        mergeConflictFiles[filePath] = {
          ours: statusMap[stagedStatus],
          theirs: statusMap[unstagedStatus],
          file: statusToHead[filePath] || 'equivalent'
        };
      }
    }

    return { stagedFiles, unstagedFiles, mergeConflictFiles };
  }

  async getStatusesForChangedFiles() {
    const { stagedFiles, unstagedFiles, mergeConflictFiles } =
      await this.getStatusBundle();
    return { stagedFiles, unstagedFiles, mergeConflictFiles };
  }

  getFilePatchForPath<TPayload extends unknown = unknown>(
    filePath: string,
    options: {
      staged?: boolean;
      patchBuffer?: PatchBuffer | null;
      builder?: BuildFilePatchOptions;
      before?: () => TPayload;
      after?: (patch: MultiFilePatch, payload: TPayload) => unknown;
    } = {}
  ) {
    const opts = {
      staged: false,
      patchBuffer: null,
      builder: {},
      before: () => {},
      after: () => {},
      ...options
    };

    return this.cache.getOrSet(
      Keys.filePatch.oneWith(filePath, { staged: opts.staged }),
      async () => {
        const diffs = await this.git().getDiffsForFilePath(filePath, {
          staged: opts.staged
        });
        const payload = opts.before();
        const patch = buildFilePatch(diffs, opts.builder);
        if (opts.patchBuffer !== null) {
          patch.adoptBuffer(opts.patchBuffer);
        }
        // TODO: This is a hack.
        opts.after(patch, payload as TPayload);
        return patch;
      }
    );
  }

  getDiffsForFilePath(filePath: string, baseCommit: string) {
    return this.cache.getOrSet(
      Keys.filePatch.oneWith(filePath, { baseCommit }),
      () => {
        return this.git().getDiffsForFilePath(filePath, { baseCommit });
      }
    );
  }

  getStagedChangesPatch(
    options: {
      builder?: Partial<BuildFilePatchOptions>;
      patchBuffer?: PatchBuffer;
      before?: () => unknown;
      after?: (patch: MultiFilePatch, payload: unknown) => void;
    } = {}
  ) {
    const opts = {
      builder: {},
      patchBuffer: null,
      before: () => {},
      after: () => {},
      ...options
    };

    return this.cache.getOrSet(Keys.stagedChanges, async () => {
      const diffs = await this.git().getStagedChangesPatch();
      const payload = opts.before();
      const patch = buildMultiFilePatch(diffs, opts.builder);
      if (opts.patchBuffer !== null) {
        patch.adoptBuffer(opts.patchBuffer);
      }
      opts.after(patch, payload);
      return patch;
    });
  }

  readFileFromIndex(filePath: string) {
    return this.cache.getOrSet(Keys.index.oneWith(filePath), () => {
      return this.git().readFileFromIndex(filePath);
    });
  }

  // Commit access

  getLastCommit() {
    return this.cache.getOrSet(Keys.lastCommit, async () => {
      const headCommit = await this.git().getHeadCommit();
      return Commit.createFromRaw(headCommit);
    });
  }

  getCommit(sha: string) {
    return this.cache.getOrSet(Keys.blob.oneWith(sha), async () => {
      const [rawCommit] = await this.git().getCommits({
        max: 1,
        ref: sha,
        includePatch: true
      });
      return Commit.createFromRaw(rawCommit);
    });
  }

  getRecentCommits(
    options: {
      max?: number;
      ref?: string;
      includeUnborn?: boolean;
      includePatch?: boolean;
    } = {}
  ) {
    return this.cache.getOrSet(Keys.recentCommits, async () => {
      const commits = await this.git().getCommits({ ref: 'HEAD', ...options });
      return commits.map((commit) => Commit.createFromRaw(commit));
    });
  }

  async isCommitPushed(sha: string) {
    const currentBranch = await this.repository.getCurrentBranch();
    const upstream = currentBranch.getPush();
    if (!upstream.isPresent()) {
      return false;
    }

    const contained = await this.git().getBranchesWithCommit(sha, {
      showLocal: false,
      showRemote: true,
      pattern: upstream.getShortRef()
    });
    return contained.some((ref) => ref.length > 0);
  }

  // Author information

  getAuthors(options: { max?: number; ref?: string } = {}) {
    // For now we'll do the naive thing and invalidate whenever HEAD moves.
    // This ensures that we get new authors introduced by newly created commits
    // or pulled commits. This means that we are constantly re-fetching data.
    // If performance becomes a concern,  we can optimize.
    return this.cache.getOrSet(Keys.authors, async () => {
      const authorMap = await this.git().getAuthors(options);
      return Object.keys(authorMap).map(
        (email) => new Author(email, authorMap[email])
      );
    });
  }

  // Branches

  getBranches() {
    return this.cache.getOrSet(Keys.branches, async () => {
      const payloads = await this.git().getBranches();
      const branches = new BranchSet();
      for (const payload of payloads) {
        let upstream: AbstractBranch = NULL_BRANCH;
        if (payload.upstream && payload.upstream.trackingRef) {
          upstream = payload.upstream.remoteName
            ? Branch.createRemoteTracking(
                payload.upstream.trackingRef,
                payload.upstream.remoteName,
                payload.upstream.remoteRef
              )
            : new Branch(payload.upstream.trackingRef);
        }

        let push = upstream;
        if (payload.push && payload.push.trackingRef) {
          push = payload.push.remoteName
            ? Branch.createRemoteTracking(
                payload.push.trackingRef,
                payload.push.remoteName,
                payload.push.remoteRef
              )
            : new Branch(payload.push.trackingRef);
        }

        branches.add(
          new Branch(payload.name, upstream, push, payload.head, {
            sha: payload.sha
          })
        );
      }
      return branches;
    });
  }

  getHeadDescription() {
    return this.cache.getOrSet(Keys.headDescription, () => {
      return this.git().describeHead();
    });
  }

  // Merging and rebasing status

  async isMerging() {
    const workdir = this.repository.getGitDirectoryPath();
    if (!workdir) return false;
    return this.git().isMerging(workdir);
  }

  async isRebasing() {
    const workdir = this.repository.getGitDirectoryPath();
    if (!workdir) return false;
    return this.git().isRebasing(workdir);
  }

  // Remotes

  getRemotes() {
    return this.cache.getOrSet(Keys.remotes, async () => {
      const remotesInfo = await this.git().getRemotes();
      let instances = remotesInfo.map(({ name, url }) => new Remote(name, url));
      return new RemoteSet(instances);
    });
  }

  addRemote(name: string, url: string): Promise<Remote> {
    return this.invalidate<Remote>(
      () => [
        ...Keys.config.eachWithSetting(`remote.${name}.url`),
        ...Keys.config.eachWithSetting(`remote.${name}.fetch`),
        Keys.remotes
      ],
      // eslint-disable-next-line no-shadow
      () =>
        this.executePipelineAction(
          'ADDREMOTE',
          async (name: string, url: string) => {
            await this.git().addRemote(name, url);
            return new Remote(name, url);
          },
          name,
          url
        )
    );
  }

  async getAheadCount(_branchName: string) {
    const bundle = await this.getStatusBundle();
    return bundle.branch?.aheadBehind.ahead ?? -1;
  }

  async getBehindCount(_branchName: string) {
    const bundle = await this.getStatusBundle();
    return bundle.branch?.aheadBehind.behind ?? -1;
  }

  getConfig(option: string, { local = false }: { local?: boolean } = {}) {
    return this.cache.getOrSet(Keys.config.oneWith(option, { local }), () => {
      return this.git().getConfig(option, { local });
    });
  }

  directGetConfig(key: string, options: { local?: boolean } = {}) {
    return this.getConfig(key, options);
  }

  // Direct blob access

  getBlobContents(sha: string) {
    return this.cache.getOrSet(Keys.blob.oneWith(sha), () => {
      return this.git().getBlobContents(sha);
    });
  }

  directGetBlobContents(sha: string) {
    return this.getBlobContents(sha);
  }

  // Discard history

  hasDiscardHistory(partialDiscardFilePath: string | null = null) {
    return this.discardHistory.hasHistory(partialDiscardFilePath);
  }

  getDiscardHistory(partialDiscardFilePath: string | null = null) {
    return this.discardHistory.getHistory(partialDiscardFilePath);
  }

  getLastHistorySnapshots(
    _partialDiscardFilePath: string
  ): HistorySnapshotWithFilePath | null;
  getLastHistorySnapshots(
    _partialDiscardFilePath: null
  ): HistorySnapshotWithFilePath[];
  getLastHistorySnapshots(
    partialDiscardFilePath: string | null = null
  ): HistorySnapshotWithFilePath | HistorySnapshotWithFilePath[] | null {
    if (partialDiscardFilePath === null) {
      return this.discardHistory.getLastSnapshots(null);
    } else {
      return this.discardHistory.getLastSnapshots(partialDiscardFilePath);
    }
  }

  // Cache

  getCache() {
    return this.cache;
  }

  invalidate<TReturnType = unknown>(
    spec: () => AbstractCacheKey[],
    body: () => Promise<TReturnType>,
    options = {}
  ): Promise<TReturnType> {
    return body().then(
      (result) => {
        this.acceptInvalidation(spec, options);
        return result;
      },
      (err) => {
        this.acceptInvalidation(spec, options);
        return Promise.reject(err);
      }
    );
  }
}

State.register(Present);

function partition<T>(
  array: Array<T>,
  predicate: (item: T) => boolean
): [T[], T[]] {
  const matches: Array<T> = [];
  const nonmatches: Array<T> = [];
  array.forEach((item) => {
    if (predicate(item)) {
      matches.push(item);
    } else {
      nonmatches.push(item);
    }
  });
  return [matches, nonmatches];
}

export type CacheEntry<V> = {
  hits: number;
  promise: Promise<V>;
  createdAt: number;
};

export class Cache {
  storage = new Map<string, CacheEntry<unknown>>();
  byGroup = new Map<string, Set<CacheKey>>();
  emitter = new Emitter();

  getOrSet<TReturnType>(
    key: CacheKey,
    operation: () => Promise<TReturnType>
  ): Promise<TReturnType> {
    const primary = key.getPrimary();
    const existing = this.storage.get(primary);
    if (existing !== undefined) {
      existing.hits++;
      // TODO: Fix?
      return existing.promise as Promise<TReturnType>;
    }

    const created = operation();

    this.storage.set(primary, {
      createdAt: performance.now(),
      hits: 0,
      promise: created
    });

    const groups = key.getGroups();
    for (let i = 0; i < groups.length; i++) {
      const group = groups[i];
      let groupSet = this.byGroup.get(group);
      if (groupSet === undefined) {
        groupSet = new Set();
        this.byGroup.set(group, groupSet);
      }
      groupSet.add(key);
    }

    this.didUpdate();

    return created;
  }

  invalidate(keys: AbstractCacheKey[]) {
    for (let i = 0; i < keys.length; i++) {
      keys[i].removeFromCache(this);
    }

    if (keys.length > 0) {
      this.didUpdate();
    }
  }

  keysInGroup(group: string) {
    return this.byGroup.get(group) || [];
  }

  removePrimary(primary: string) {
    this.storage.delete(primary);
    this.didUpdate();
  }

  removeFromGroup(group: string, key: CacheKey) {
    const groupSet = this.byGroup.get(group);
    groupSet && groupSet.delete(key);
    this.didUpdate();
  }

  [Symbol.iterator]() {
    return this.storage[Symbol.iterator]();
  }

  clear() {
    this.storage.clear();
    this.byGroup.clear();
    this.didUpdate();
  }

  didUpdate() {
    this.emitter.emit('did-update');
  }

  /* istanbul ignore next */
  onDidUpdate(callback: () => unknown) {
    return this.emitter.on('did-update', callback);
  }

  destroy() {
    this.emitter.dispose();
  }
}
