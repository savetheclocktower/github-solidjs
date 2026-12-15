import remote from '@electron/remote';
import { parse as parseStatus } from '@pulsar-edit/what-the-status';
import * as childProcess from 'child_process';
import { ChildProcess } from 'child_process';
import { GitProcess, IGitResult } from 'dugite';
import { CompositeDisposable, Disposable } from 'event-kit';
import * as fs from 'fs-extra';
import * as os from 'os';
import * as path from 'path';
import treeKill from 'tree-kill';
import * as util from 'util';
import { Diff, parse as parseDiff } from 'what-the-diff';

import AsyncQueue from './async-queue';
import GitPromptServer, { type PromptCallback } from './git-prompt-server';
import GitTempDir from './git-temp-dir';
import GitWorker from './git-worker';
import {
  CO_AUTHOR_REGEX,
  extractCoAuthorsAndRawCommitMessage,
  fileExists,
  getAtomHelperPath,
  getDugitePath,
  getSharedModulePath,
  isBinary,
  isFileExecutable,
  isFileSymlink,
  LINE_ENDING_REGEX,
  normalizeGitHelperPath,
  toGitPathSep,
  toNativePathSep
} from './helpers';
import Author, { AbstractAuthor } from './models/author';
import {
  CommandConfigEntry,
  findCommandConfig,
  parseConfigList
} from './models/command-config';
import { MergeResult } from './models/discard-history';
import File from './models/patch/file';
import {
  isStatusCode,
  RawStatusEntry,
  StatusName,
  statusNameForStatusCode
} from './models/repository-states/state';
import type { ObjectFormat } from './object-format';
import { configKey } from './package-config';
import GitTimingsView, { Marker } from './views/git-timings-view';

export type SimpleHunk = {
  oldStartLine: number;
  oldLineCount: number;
  newStartLine: number;
  newLineCount: number;
  lines: string[];
  heading?: string;
};

export type SimpleDiff = {
  oldPath: string | null;
  newPath: string | null;
  oldMode: string | null;
  newMode: string | null;
  status: string;
  hunks: SimpleHunk[];
  binary: boolean;
};

// Types that are (or can be coerced into) strings.
type Arg = string | boolean | null;

// function parseDiff(diff: string): SimpleDiff[] {
//   let result = _parseDiff(diff) as SimpleDiff[];
//   return result;
// }

// async function parseStatus(status: string): Promise<RawStatusParseResult> {
//   let result = await _parseStatus(status);
//   return result as RawStatusParseResult;
// }

export type StagingStatus = 'staged' | 'unstaged';

type StagingStatusCallback<T> = () => T;

export function isStagingStatusCallback<T>(
  value: any
): value is StagingStatusCallback<T> {
  return typeof value === 'function' && value.length === 0;
}

export type StagingCallbacks<T = unknown> = Record<
  StagingStatus,
  T | (() => T)
>;

type Timing = {
  execTime: number;
  spawnTime: number;
  ipcTime?: number;
};

type GetBranchesRemote = {
  trackingRef?: string;
  remoteName?: string;
  remoteRef?: string;
};

type GetAuthorsResult = Record<string, string>;
type GetBranchesResult = {
  name: string;
  sha: string;
  head: boolean;
  upstream?: GetBranchesRemote;
  push?: GetBranchesRemote;
};

// TODO
type BeforeRunEvent = {
  args: Arg[];
  opts: ExecuteGitCommandOptions;
};

export type GitShellOutStrategyOptions = {
  parallelism?: number;
  queue?: AsyncQueue;
  prompt?: PromptCallback;
};
// { username?: string; password: String }

type GitShellOutStrategyExecOptions = {
  stdin?: string | null;
  useGitPromptServer?: boolean;
  useGpgWrapper?: boolean;
  useGpgAtomPrompt?: boolean;
  writeOperation?: boolean;
  beforeRun?(event: BeforeRunEvent): Promise<BeforeRunEvent>;
  /**
   * Kills the git process when aborted. The `exec` promise then rejects with
   * the signal's `reason`.
   */
  signal?: AbortSignal;
};

type ExecuteGitCommandOptions = {
  env: typeof process.env;
  stdin: string;
  stdinEncoding: string;
  processCallback: (child: ChildProcess) => void;
};

export type RawCommit = {
  sha: string;
  author?: Author;
  authorDate?: number;
  messageSubject: string;
  messageBody: string;
  coAuthors?: AbstractAuthor[];
  unbornRef: boolean;
  patch?: Diff[];
};

const MAX_STATUS_OUTPUT_LENGTH = 1024 * 1024 * 10;

let headless: boolean | null = null;
let execPathPromise: Promise<string | null> | null = null;

function exposeControlCharacters(raw: string | undefined) {
  if (!raw) {
    return '';
  }

  // eslint-disable-next-line no-control-regex
  return raw.replace(/\u0000/gu, '<NUL>\n').replace(/\u001F/gu, '<SEP>');
}

/**
 * A shared error class with extra metadata defined.
 */
export class GitError extends Error {
  static is(error: any): error is GitError {
    return error instanceof GitError;
  }

  name = 'GitError';

  stdErr: string;
  stdOut: string;
  command: string;
  code: number | string;
  path?: string;
  userMessage?: string;

  constructor(
    message: string,
    extra: {
      code?: number | string;
      stdErr?: string;
      stdOut?: string;
      command?: string;
    }
  ) {
    super(message);
    this.message = message;
    this.stack = new Error().stack;

    this.code = extra.code ?? '';
    this.stdErr = extra.stdErr ?? '';
    this.stdOut = extra.stdOut ?? '';
    this.command = extra.command ?? '';
  }
}

/**
 * If `stdErr` says Git refused to work in a repository because another user
 * owns it (and it isn't listed in `safe.directory`), returns that
 * repository's path as Git wrote it; otherwise `null`. Git 2.36 and later say
 * "detected dubious ownership"; 2.35.2 through 2.35.x said "unsafe
 * repository".
 */
export function unsafeRepositoryPath(stdErr: string): string | null {
  const match =
    /detected dubious ownership in repository at '([^']+)'/.exec(stdErr) ??
    /unsafe repository \('([^']+)' is owned by someone else\)/.exec(stdErr);
  return match ? match[1] : null;
}

function buildAddedFilePatch(
  filePath: string,
  contents: string | null | undefined,
  mode: string,
  realpath: string | null | undefined
): Diff {
  const hunks = [];
  if (contents) {
    let noNewLine;
    let lines;
    if (mode === File.modes.SYMLINK) {
      noNewLine = false;
      lines = [
        `+${toGitPathSep(realpath ?? '')}`,
        '\\ No newline at end of file'
      ];
    } else {
      noNewLine = contents[contents.length - 1] !== '\n';
      lines = contents
        .trim()
        .split(LINE_ENDING_REGEX)
        .map((line) => `+${line}`);
    }
    if (noNewLine) {
      lines.push('\\ No newline at end of file');
    }
    hunks.push({
      lines,
      oldStartLine: 0,
      oldLineCount: 0,
      newStartLine: 1,
      heading: '',
      newLineCount: noNewLine ? lines.length - 1 : lines.length
    });
  }
  return {
    oldPath: null,
    newPath: toNativePathSep(filePath),
    oldMode: null,
    newMode: mode,
    status: 'added',
    hunks,
    binary: false
  };
}

export class LargeRepoError extends Error {
  name = 'LargeRepoError';
  constructor(message = 'Repo too large') {
    super(message);
    this.message = message;
    this.stack = new Error().stack;
  }
}

const DISABLE_COLOR_FLAGS = [
  'branch',
  'diff',
  'showBranch',
  'status',
  'ui'
].reduce<string[]>((acc, type) => {
  acc.unshift('-c', `color.${type}=false`);
  return acc;
}, []);

/**
 * Expand config path name per
 * https://git-scm.com/docs/git-config#git-config-pathname.
 *
 * This regex attempts to get the specified user's home directory.
 *
 * For example: on macOS, `~kuychaco/` is expanded to the specified user’s home
 * directory (`/Users/kuychaco`).
 *
 * Regex translation:
 *
 * ^~ line starts with tilde
 * ([^\\\\/]*)[\\\\/] captures non-slash characters before first slash
 */
const EXPAND_TILDE_REGEX = new RegExp('^~([^\\\\/]*)[\\\\/]');

export default class GitShellOutStrategy {
  static defaultExecArgs: GitShellOutStrategyExecOptions = {
    stdin: null,
    useGitPromptServer: false,
    useGpgWrapper: false,
    useGpgAtomPrompt: false,
    writeOperation: false
  };

  workingDir: string | null;
  commandQueue: AsyncQueue;

  prompt?: PromptCallback;

  constructor(
    workingDir: string | null,
    options: GitShellOutStrategyOptions = {}
  ) {
    this.workingDir = workingDir;
    if (options.queue) {
      this.commandQueue = options.queue;
    } else {
      let parallelism = options.parallelism ?? Math.max(3, os.cpus().length);
      this.commandQueue = new AsyncQueue({ parallelism });
    }

    this.prompt = options.prompt;

    headless ??= !remote.getCurrentWindow().isVisible();
  }

  /**
   * Provide an asynchronous callback to be used to request input from the user
   * for git operations.
   *
   * `prompt` must be a callable that accepts a query object `{prompt,
   * includeUsername}` and returns a Promise that either resolves with a result
   * object `{[username], password}` or rejects on cancellation.
   */
  setPromptCallback(prompt: PromptCallback) {
    this.prompt = prompt;
  }

  /**
   * Execute a command and read the output using the embedded Git environment.
   */
  async exec(
    args: Arg[],
    options: GitShellOutStrategyExecOptions = GitShellOutStrategy.defaultExecArgs
  ): Promise<string> {
    const {
      stdin,
      useGitPromptServer,
      useGpgWrapper,
      useGpgAtomPrompt,
      writeOperation
    } = { ...GitShellOutStrategy.defaultExecArgs, ...options };
    const subscriptions = new CompositeDisposable();
    const diagnosticsEnabled =
      process.env.ATOM_GITHUB_GIT_DIAGNOSTICS ||
      atom.config.get(configKey('gitDiagnostics'));

    const formattedArgs = `git ${args.join(' ')} in ${this.workingDir}`;
    const timingMarker = GitTimingsView.generateMarker(`git ${args.join(' ')}`);
    timingMarker.mark('queued');

    args.unshift(...DISABLE_COLOR_FLAGS);

    if (execPathPromise === null) {
      // Attempt to collect the --exec-path from a native git installation.
      execPathPromise = new Promise<string | null>((resolve) => {
        childProcess.exec('git --exec-path', (error, stdout) => {
          if (error) {
            // Oh well
            resolve(null);
            return;
          }
          resolve(stdout.trim());
        });
      });
    }
    const execPath = await execPathPromise;

    return this.commandQueue.push(
      async () => {
        timingMarker.mark('prepare');
        let gitPromptServer: GitPromptServer;

        const pathParts = [];
        if (process.env.PATH) {
          pathParts.push(process.env.PATH);
        }
        if (execPath) {
          pathParts.push(execPath);
        }

        // Inherit variables from the current environment.
        const env: typeof process.env = {
          ...process.env,
          GIT_TERMINAL_PROMPT: '0',
          GIT_OPTIONAL_LOCKS: '0',
          PATH: pathParts.join(path.delimiter)
        };

        const gitTempDir = new GitTempDir();

        if (useGpgWrapper) {
          await gitTempDir.ensure();
          args.unshift('-c', `gpg.program=${gitTempDir.getGpgWrapperSh()}`);
        }

        if (useGitPromptServer) {
          gitPromptServer = new GitPromptServer(gitTempDir);
          await gitPromptServer.start(this.prompt);

          env.ATOM_GITHUB_TMP = gitTempDir.getRootPath();
          env.ATOM_GITHUB_ASKPASS_PATH = normalizeGitHelperPath(
            gitTempDir.getAskPassJs()
          );
          env.ATOM_GITHUB_CREDENTIAL_PATH = normalizeGitHelperPath(
            gitTempDir.getCredentialHelperJs()
          );
          env.ATOM_GITHUB_ELECTRON_PATH =
            normalizeGitHelperPath(getAtomHelperPath());
          env.ATOM_GITHUB_SOCK_ADDR = gitPromptServer.getAddress();

          env.ATOM_GITHUB_WORKDIR_PATH = this.workingDir ?? undefined;
          env.ATOM_GITHUB_DUGITE_PATH = getDugitePath();
          env.ATOM_GITHUB_KEYTAR_STRATEGY_PATH =
            getSharedModulePath('keytar-strategy');

          // "ssh" won't respect `SSH_ASKPASS` unless
          //
          // (a) it's running without a tty;
          // (b) `DISPLAY` is set to something nonempty.
          //
          // But on macOS, `DISPLAY` is unset. Ensure that it is present so our
          // `SSH_ASKPASS` is respected.
          if (!process.env.DISPLAY || process.env.DISPLAY.length === 0) {
            env.DISPLAY = 'atom-github-placeholder';
          }

          env.ATOM_GITHUB_ORIGINAL_PATH = process.env.PATH || '';
          env.ATOM_GITHUB_ORIGINAL_GIT_ASKPASS = process.env.GIT_ASKPASS || '';
          env.ATOM_GITHUB_ORIGINAL_SSH_ASKPASS = process.env.SSH_ASKPASS || '';
          env.ATOM_GITHUB_ORIGINAL_GIT_SSH_COMMAND =
            process.env.GIT_SSH_COMMAND || '';
          env.ATOM_GITHUB_SPEC_MODE = atom.inSpecMode() ? 'true' : 'false';

          env.SSH_ASKPASS = normalizeGitHelperPath(gitTempDir.getAskPassSh());
          env.GIT_ASKPASS = normalizeGitHelperPath(gitTempDir.getAskPassSh());

          if (process.platform === 'linux') {
            env.GIT_SSH_COMMAND = gitTempDir.getSshWrapperSh();
          } else if (process.env.GIT_SSH_COMMAND) {
            env.GIT_SSH_COMMAND = process.env.GIT_SSH_COMMAND;
          } else {
            env.GIT_SSH = process.env.GIT_SSH;
          }

          const credentialHelperSh = normalizeGitHelperPath(
            gitTempDir.getCredentialHelperSh()
          );
          args.unshift('-c', `credential.helper=${credentialHelperSh}`);
        }

        if (useGpgWrapper && useGitPromptServer && useGpgAtomPrompt) {
          env.ATOM_GITHUB_GPG_PROMPT = 'true';
        }

        if (diagnosticsEnabled) {
          env.GIT_TRACE = 'true';
          env.GIT_TRACE_CURL = 'true';
        }

        let opts: Partial<ExecuteGitCommandOptions> = { env };

        if (stdin) {
          opts.stdin = stdin;
          opts.stdinEncoding = 'utf8';
        }

        if (process.env.PRINT_GIT_TIMES) {
          console.time(`git:${formattedArgs}`);
        }

        // The body is async, but a `Promise` executor must not be: a throw
        // inside an async executor (from `beforeRun`, or `executeGitCommand`
        // when there's no working directory) would leave this promise
        // pending forever. Route any such throw to `reject` instead.
        return new Promise((resolve, reject) => {
          (async () => {
            if (options.beforeRun) {
              const newArgsOpts = await options.beforeRun({
                args,
                opts: opts as ExecuteGitCommandOptions
              });
              args = newArgsOpts.args;
              opts = newArgsOpts.opts;
            }
            const { promise, cancel } = this.executeGitCommand(
              args,
              opts as ExecuteGitCommandOptions,
              timingMarker
            );

            let expectCancel = false;

            // Unlike a cancelled credential prompt (which resolves), an abort
            // must reject so that callers don't proceed as if the command
            // succeeded.
            const abortSignal = options.signal;
            let aborted = false;
            const onAbort = () => {
              aborted = true;
              expectCancel = true;
              void cancel();
            };
            if (abortSignal) {
              if (abortSignal.aborted) {
                onAbort();
              } else {
                abortSignal.addEventListener('abort', onAbort, { once: true });
                subscriptions.add(
                  new Disposable(() =>
                    abortSignal.removeEventListener('abort', onAbort)
                  )
                );
              }
            }

            if (gitPromptServer) {
              subscriptions.add(
                gitPromptServer.onDidCancel(async ({ handlerPid }) => {
                  expectCancel = true;
                  await cancel();

                  // On Windows, the `SSH_ASKPASS` handler is executed as a non-child
                  // process, so the `bin\git-askpass-atom.sh` process does not
                  // terminate when the git process is killed.
                  //
                  // Kill the handler process *after* the git process has been killed
                  // to ensure that git doesn't have a chance to fall back to
                  // `GIT_ASKPASS` from the credential handler.
                  await new Promise<void>((resolveKill, rejectKill) => {
                    treeKill(handlerPid, 'SIGTERM', (err) => {
                      if (err) {
                        rejectKill(err);
                      } else {
                        resolveKill();
                      }
                    });
                  });
                })
              );
            }

            const {
              stdout = undefined,
              stderr = undefined,
              exitCode = undefined,
              signal = undefined,
              timing = undefined
            }: {
              signal?: AbortSignal;
              stdout?: string;
              stderr?: string;
              exitCode?: number;
              timing?: Timing;
            } = await promise.catch((err) => {
              if (err.signal) {
                return {
                  stdout: undefined,
                  stderr: undefined,
                  exitCode: undefined,
                  timing: undefined,
                  signal: err.signal as AbortSignal
                };
              }
              reject(err);
              return {
                stdout: undefined,
                stderr: undefined,
                exitCode: undefined,
                timing: undefined,
                signal: undefined
              };
            });

            if (timing) {
              const { execTime, spawnTime, ipcTime = 0 } = timing;
              const now = performance.now();
              timingMarker.mark(
                'nexttick',
                now - execTime - spawnTime - ipcTime
              );
              timingMarker.mark('execute', now - execTime - ipcTime);
              timingMarker.mark('ipc', now - ipcTime);
            }
            timingMarker.finalize();

            if (process.env.PRINT_GIT_TIMES) {
              console.timeEnd(`git:${formattedArgs}`);
            }

            // The server's socket lives in the temp dir, so close it first.
            // Neither is awaited; the command's result doesn't depend on them.
            Promise.resolve(gitPromptServer?.terminate())
              .finally(() => gitTempDir.dispose())
              .catch((err) =>
                console.warn('Could not clean up git temp dir', err)
              );
            subscriptions.dispose();

            if (diagnosticsEnabled) {
              if (headless) {
                let summary = `git:${formattedArgs}\n`;
                if (exitCode !== undefined) {
                  summary += `exit status: ${exitCode}\n`;
                } else if (signal) {
                  summary += `exit signal: ${signal}\n`;
                }
                if (stdin && stdin.length !== 0) {
                  summary += `stdin:\n${exposeControlCharacters(stdin)}\n`;
                }
                summary += 'stdout:';
                if ((stdout ?? '').length === 0) {
                  summary += ' <empty>\n';
                } else {
                  summary += `\n${exposeControlCharacters(stdout)}\n`;
                }
                summary += 'stderr:';
                if ((stderr ?? '').length === 0) {
                  summary += ' <empty>\n';
                } else {
                  summary += `\n${exposeControlCharacters(stderr)}\n`;
                }

                console.log(summary);
              } else {
                const headerStyle = 'font-weight: bold; color: blue;';

                console.groupCollapsed(`git:${formattedArgs}`);
                if (exitCode !== undefined) {
                  console.log(
                    '%cexit status%c %d',
                    headerStyle,
                    'font-weight: normal; color: black;',
                    exitCode
                  );
                } else if (signal) {
                  console.log(
                    '%cexit signal%c %s',
                    headerStyle,
                    'font-weight: normal; color: black;',
                    signal
                  );
                }
                console.log(
                  '%cfull arguments%c %s',
                  headerStyle,
                  'font-weight: normal; color: black;',
                  util.inspect(args, { breakLength: Infinity })
                );
                if (stdin && stdin.length !== 0) {
                  console.log('%cstdin', headerStyle);
                  console.log(exposeControlCharacters(stdin));
                }
                console.log('%cstdout', headerStyle);
                console.log(exposeControlCharacters(stdout));
                console.log('%cstderr', headerStyle);
                console.log(exposeControlCharacters(stderr));
                console.groupEnd();
              }
            }

            if (aborted) {
              reject(abortSignal!.reason);
              return;
            }

            if (exitCode !== 0 && !expectCancel) {
              const err = new GitError(
                `${formattedArgs} exited with code ${exitCode}\nstdout: ${stdout}\nstderr: ${stderr}`,
                {
                  code: exitCode,
                  stdErr: stderr,
                  stdOut: stdout,
                  command: formattedArgs
                }
              );
              reject(err);
            }

            resolve(stdout ?? '');
          })().catch(reject);
        });
      },
      { parallel: !writeOperation }
    );
  }

  async gpgExec(args: string[], options: GitShellOutStrategyExecOptions) {
    try {
      return await this.exec(args.slice(), {
        useGpgWrapper: true,
        useGpgAtomPrompt: false,
        ...options
      });
    } catch (e) {
      if (!GitError.is(e)) throw e;
      if (/gpg failed/.test(e.stdErr ?? '')) {
        return await this.exec(args, {
          useGitPromptServer: true,
          useGpgWrapper: true,
          useGpgAtomPrompt: true,
          ...options
        });
      } else {
        throw e;
      }
    }
  }

  executeGitCommand(
    args: Arg[],
    options: ExecuteGitCommandOptions,
    marker: Marker | null = null
  ): { promise: Promise<IGitResult>; cancel: () => Promise<void> } {
    if (this.workingDir === null) {
      throw new GitError('No working directory', {});
    }

    let sanitizedArgs = args.map((arg) => {
      if (typeof arg === 'string') {
        return arg;
      } else if (typeof arg === 'boolean') {
        return String(arg);
      } else {
        return '';
      }
    });

    // Run in the worker process when we can, so spawning doesn't block the
    // UI; otherwise (or when asked to) run `git` from this process.
    let worker = process.env.ATOM_GITHUB_INLINE_GIT_EXEC
      ? null
      : GitWorker.getInstance();
    if (worker?.isAvailable()) {
      return worker.request({
        args: sanitizedArgs,
        workingDir: this.workingDir,
        options
      });
    }

    marker?.mark('nexttick');

    let childPid: number | undefined;
    options.processCallback = (child) => {
      childPid = child.pid;

      child.stdin?.on('error', (err) => {
        throw new Error(
          `Error writing to stdin: git ${args.join(' ')} in ${
            this.workingDir
          }\n${options.stdin}\n${err}`
        );
      });
    };

    const promise = GitProcess.exec(sanitizedArgs, this.workingDir, options);
    marker?.mark('execute');

    return {
      promise,
      cancel: () => {
        if (!childPid) {
          return Promise.resolve();
        }

        return new Promise<void>((resolve, reject) => {
          treeKill(childPid!, 'SIGTERM', (err) => {
            if (err) {
              reject(err);
            } else {
              resolve();
            }
          });
        });
      }
    };
  }

  async resolveDotGitDir() {
    if (this.workingDir === null) return null;
    try {
      await fs.stat(this.workingDir); // fails if folder doesn't exist
      const output = await this.exec([
        'rev-parse',
        '--resolve-git-dir',
        path.join(this.workingDir, '.git')
      ]);
      const dotGitDir = output.trim();
      return toNativePathSep(dotGitDir);
    } catch (e) {
      return null;
    }
  }

  /**
   * If Git refuses to work in this repository because another user owns it,
   * returns the repository's path as Git reports it (the form to add to
   * `safe.directory`); otherwise `null`. `resolveDotGitDir` can't tell us:
   * `--resolve-git-dir` skips Git's ownership check.
   */
  async getUnsafeRepositoryPath(): Promise<string | null> {
    try {
      await this.exec(['rev-parse', '--show-toplevel']);
      return null;
    } catch (e) {
      if (GitError.is(e)) return unsafeRepositoryPath(e.stdErr);
      throw e;
    }
  }

  /**
   * The repository's own config settings (including files it includes) that
   * can make Git run a program; see `models/command-config`. Listing config
   * runs nothing, so this is safe in a repository that isn't trusted yet.
   */
  async getCommandConfig(): Promise<CommandConfigEntry[]> {
    const output = await this.exec([
      'config',
      '--list',
      '--show-scope',
      // The default when no scope is given, but explicit: a setting hidden in
      // an included file must not be missed. (We read every scope and filter
      // afterward, so that included settings report the scope that
      // included them.)
      '--includes',
      '-z'
    ]);
    return findCommandConfig(parseConfigList(output));
  }

  /**
   * Creates a repository in the working directory. Without `objectFormat`,
   * git chooses the hash algorithm as it would for a bare `git init`.
   */
  init({ objectFormat }: { objectFormat?: ObjectFormat } = {}) {
    return this.exec([
      'init',
      ...(objectFormat ? [`--object-format=${objectFormat}`] : []),
      this.workingDir
    ]);
  }

  /**
   * Staging/Unstaging files and patches and committing
   */
  stageFiles(paths: string[]) {
    if (paths.length === 0) {
      return Promise.resolve('');
    }
    const args = ['add'].concat(paths.map(toGitPathSep));
    return this.exec(args, { writeOperation: true });
  }

  unstageFiles(paths: string[], commit = 'HEAD') {
    if (paths.length === 0) {
      return Promise.resolve('');
    }
    const args = ['reset', commit, '--'].concat(paths.map(toGitPathSep));
    return this.exec(args, { writeOperation: true });
  }

  async fetchCommitMessageTemplate() {
    let templatePath = await this.getConfig('commit.template');
    if (!templatePath) {
      return null;
    }

    const homeDir = os.homedir();

    templatePath = templatePath
      .trim()
      .replace(EXPAND_TILDE_REGEX, (_, user) => {
        // if no user is specified, fall back to using the home directory.
        return `${user ? path.join(path.dirname(homeDir), user) : homeDir}/`;
      });
    templatePath = toNativePathSep(templatePath);

    if (!path.isAbsolute(templatePath)) {
      templatePath = path.join(this.workingDir ?? '', templatePath);
    }

    if (!(await fileExists(templatePath))) {
      throw new Error(
        `Invalid commit template path set in Git config: ${templatePath}`
      );
    }
    return await fs.readFile(templatePath, { encoding: 'utf8' });
  }

  stageFileModeChange(fileName: string, newMode: string) {
    const indexReadPromise = this.exec(['ls-files', '-s', '--', fileName]);
    return this.exec(
      ['update-index', '--cacheinfo', `${newMode},<OID_TBD>,${fileName}`],
      {
        writeOperation: true,
        beforeRun: async function determineArgs({ opts }) {
          const index = await indexReadPromise;
          // `ls-files -s` prints `<mode> <oid> <stage>\t<path>`. Don't slice
          // by position: an OID is 40 characters in SHA-1 repos but 64 in
          // SHA-256 repos.
          const oid = index.split(' ')[1];
          return {
            opts,
            args: [
              'update-index',
              '--cacheinfo',
              `${newMode},${oid},${fileName}`
            ]
          };
        }
      }
    );
  }

  stageFileSymlinkChange(fileName: string) {
    return this.exec(['rm', '--cached', fileName], { writeOperation: true });
  }

  applyPatch(patch: string, { index }: { index?: boolean } = {}) {
    const args = ['apply', '-'];
    if (index) {
      args.splice(1, 0, '--cached');
    }
    return this.exec(args, { stdin: patch, writeOperation: true });
  }

  async commit(
    rawMessage: string,
    {
      allowEmpty,
      amend,
      coAuthors,
      verbatim
    }: {
      verbatim?: boolean;
      coAuthors?: AbstractAuthor[];
      amend?: boolean;
      allowEmpty?: boolean;
    } = {}
  ) {
    const args = ['commit'];
    let msg;

    // If we're amending and no new message is passed, use the last commit's
    // message. Ensure that we don't mangle it in the process.
    if (amend && rawMessage.length === 0) {
      const { unbornRef, messageBody, messageSubject } =
        await this.getHeadCommit();
      if (unbornRef) {
        msg = rawMessage;
      } else {
        msg = `${messageSubject}\n\n${messageBody}`.trim();
        verbatim = true;
      }
    } else {
      msg = rawMessage;
    }

    // If a commit template is used, strip commented lines from the message to
    // be consistent with command-line git.
    const template = await this.fetchCommitMessageTemplate();
    if (template) {
      // Respect the comment character from user settings or fall back to # as
      // default.
      //
      // https://git-scm.com/docs/git-config#git-config-corecommentChar
      let commentChar = (await this.getConfig('core.commentChar')) ?? '#';
      msg = msg
        .split('\n')
        .filter((line) => !line.startsWith(commentChar))
        .join('\n');
    }

    // Determine the cleanup mode.
    if (verbatim) {
      args.push('--cleanup=verbatim');
    } else {
      const configured = await this.getConfig('commit.cleanup');
      const mode =
        configured && configured !== 'default' ? configured : 'strip';
      args.push(`--cleanup=${mode}`);
    }

    // Add co-author commit trailers if necessary.
    if (coAuthors && coAuthors.length > 0) {
      msg = await this.addCoAuthorsToMessage(msg, coAuthors);
    }

    args.push('-m', msg.trim());

    if (amend) {
      args.push('--amend');
    }
    if (allowEmpty) {
      args.push('--allow-empty');
    }
    return this.gpgExec(args, { writeOperation: true });
  }

  addCoAuthorsToMessage(message: string, coAuthors: AbstractAuthor[] = []) {
    const trailers = coAuthors.map((author) => {
      return {
        token: 'Co-Authored-By',
        value: `${author.getFullName()} <${author.getEmail()}>`
      };
    });

    // Ensure that the message ends with a newline for git-interpret trailers
    // to work.
    const msg = `${message.trim()}\n`;

    return trailers.length ? this.mergeTrailers(msg, trailers) : msg;
  }

  /**
   * File Status and Diffs
   */
  async getStatusBundle() {
    const args = [
      'status',
      '--porcelain=v2',
      '--branch',
      '--untracked-files=all',
      '--ignore-submodules=dirty',
      '-z'
    ];
    const output = await this.exec(args);
    if (output.length > MAX_STATUS_OUTPUT_LENGTH) {
      throw new LargeRepoError();
    }

    const results = await parseStatus(output);

    for (const entryType in results) {
      if (Array.isArray(results[entryType as keyof typeof results])) {
        // TODO: ????????
        let value = results[
          entryType as keyof typeof results
        ] as RawStatusEntry[];
        this.updateNativePathSepForEntries(value);
      }
    }

    return results;
  }

  updateNativePathSepForEntries(entries: RawStatusEntry[]) {
    entries.forEach((entry) => {
      // Normally we would avoid mutating responses from other package's APIs,
      // but we control the `what-the-status` module and know there are no side
      // effects. This is a hot code path and by mutating we avoid creating new
      // objects that will just be GC'ed.
      if (entry.filePath) {
        entry.filePath = toNativePathSep(entry.filePath);
      }
      if (entry.origFilePath) {
        entry.origFilePath = toNativePathSep(entry.origFilePath);
      }
    });
  }

  async diffFileStatus(
    options: {
      staged?: boolean;
      target?: string;
    } = {}
  ) {
    const args = ['diff', '--name-status', '--no-renames'];
    if (options.staged) {
      args.push('--staged');
    }
    if (options.target) {
      args.push(options.target);
    }
    const output = await this.exec(args);

    const fileStatuses: Record<string, StatusName> = {};
    (output ?? '')
      .trim()
      .split(LINE_ENDING_REGEX)
      .forEach((line) => {
        const [status, rawFilePath] = line.split('\t');
        if (!isStatusCode(status)) return;
        const filePath = toNativePathSep(rawFilePath);
        fileStatuses[filePath] = statusNameForStatusCode(status);
      });

    if (!options.staged) {
      const untracked = await this.getUntrackedFiles();
      untracked.forEach((filePath) => {
        fileStatuses[filePath] = 'added';
      });
    }
    return fileStatuses;
  }

  async getUntrackedFiles(): Promise<string[]> {
    const output = await this.exec([
      'ls-files',
      '--others',
      '--exclude-standard'
    ]);
    if (output.trim() === '') return [];
    return output.trim().split(LINE_ENDING_REGEX).map(toNativePathSep);
  }

  async getDiffsForFilePath(
    filePath: string,
    {
      staged,
      baseCommit
    }: {
      staged?: boolean;
      baseCommit?: string;
    } = {}
  ) {
    let args = [
      'diff',
      '--no-prefix',
      '--no-ext-diff',
      '--no-renames',
      '--diff-filter=u'
    ];
    if (staged) {
      args.push('--staged');
    }
    if (baseCommit) {
      args.push(baseCommit);
    }
    args = args.concat(['--', toGitPathSep(filePath)]);
    const output = await this.exec(args);

    let rawDiffs: Diff[] = [];
    if (output) {
      rawDiffs = parseDiff(output).filter(
        (rawDiff) => rawDiff.status !== 'unmerged'
      );

      for (let i = 0; i < rawDiffs.length; i++) {
        const rawDiff = rawDiffs[i];
        if (rawDiff.oldPath) {
          rawDiff.oldPath = toNativePathSep(rawDiff.oldPath);
        }
        if (rawDiff.newPath) {
          rawDiff.newPath = toNativePathSep(rawDiff.newPath);
        }
      }
    }

    if (!staged && (await this.getUntrackedFiles()).includes(filePath)) {
      // Add untracked file.
      const absPath = path.join(this.workingDir ?? '', filePath);
      const executable = await isFileExecutable(absPath);
      const symlink = await isFileSymlink(absPath);
      const contents = await fs.readFile(absPath, { encoding: 'utf8' });
      const binary = isBinary(contents);
      let mode;
      let realpath;
      if (executable) {
        mode = File.modes.EXECUTABLE;
      } else if (symlink) {
        mode = File.modes.SYMLINK;
        realpath = await fs.realpath(absPath);
      } else {
        mode = File.modes.NORMAL;
      }

      rawDiffs.push(
        buildAddedFilePatch(filePath, binary ? null : contents, mode, realpath)
      );
    }
    if (rawDiffs.length > 2) {
      throw new Error(
        `Expected between 0 and 2 diffs for ${filePath} but got ${rawDiffs.length}`
      );
    }
    return rawDiffs;
  }

  async getStagedChangesPatch() {
    const output = await this.exec([
      'diff',
      '--staged',
      '--no-prefix',
      '--no-ext-diff',
      '--no-renames',
      '--diff-filter=u'
    ]);

    if (!output) return [];

    const diffs = parseDiff(output);
    for (const diff of diffs) {
      if (diff.oldPath) {
        diff.oldPath = toNativePathSep(diff.oldPath);
      }
      if (diff.newPath) {
        diff.newPath = toNativePathSep(diff.newPath);
      }
    }
    return diffs;
  }

  /**
   * Miscellaneous getters
   */
  async getCommit(ref: string) {
    const [commit] = await this.getCommits({
      max: 1,
      ref,
      includeUnborn: true
    });
    return commit;
  }

  async getHeadCommit() {
    const [headCommit] = await this.getCommits({
      max: 1,
      ref: 'HEAD',
      includeUnborn: true
    });
    return headCommit;
  }

  async getCommits(
    options: {
      max?: number;
      ref?: string;
      includeUnborn?: boolean;
      includePatch?: boolean;
    } = {}
  ): Promise<RawCommit[]> {
    const { max, ref, includeUnborn, includePatch } = {
      max: 1,
      ref: 'HEAD',
      includeUnborn: false,
      includePatch: false,
      ...options
    };

    // https://git-scm.com/docs/git-log#_pretty_formats
    // %x00 - null byte
    // %H - commit SHA
    // %ae - author email
    // %an = author full name
    // %at - timestamp, UNIX timestamp
    // %s - subject
    // %b - body
    const args = [
      'log',
      '--pretty=format:%H%x00%ae%x00%an%x00%at%x00%s%x00%b%x00',
      '--no-abbrev-commit',
      '--no-prefix',
      '--no-ext-diff',
      '--no-renames',
      '-z',
      '-n',
      String(max),
      ref
    ];

    if (includePatch) {
      args.push('--patch', '-m', '--first-parent');
    }

    const output = await this.exec(args.concat('--')).catch((err) => {
      if (
        /unknown revision/.test(err.stdErr) ||
        /bad revision 'HEAD'/.test(err.stdErr)
      ) {
        return '';
      } else {
        throw err;
      }
    });

    if (output === '') {
      return includeUnborn
        ? [{ sha: '', messageSubject: '', messageBody: '', unbornRef: true }]
        : [];
    }

    const fields = output.trim().split('\0');
    const commits: RawCommit[] = [];

    for (let i = 0; i < fields.length; i += 7) {
      const body = fields[i + 5].trim();
      let patch: Diff[] = [];
      if (includePatch) {
        const diffs = fields[i + 6];
        patch = parseDiff(diffs.trim());
      }

      const { message: messageBody, coAuthors } =
        extractCoAuthorsAndRawCommitMessage(body);

      let bundle: RawCommit = {
        sha: fields[i]?.trim(),
        author: new Author(fields[i + 1]?.trim(), fields[i + 2]?.trim()),
        authorDate: parseInt(fields[i + 3], 10),
        messageSubject: fields[i + 4],
        messageBody,
        coAuthors,
        unbornRef: false,
        patch
      };

      commits.push(bundle);
    }

    return commits;
  }

  async getAuthors(
    options: { max?: number; ref?: string } = {}
  ): Promise<GetAuthorsResult> {
    const { max, ref } = { max: 1, ref: 'HEAD', ...options };

    // https://git-scm.com/docs/git-log#_pretty_formats
    // %x1F - field separator byte
    // %an - author name
    // %ae - author email
    // %cn - committer name
    // %ce - committer email
    // %(trailers:unfold,only) - the commit message trailers, separated
    //                           by newlines and unfolded (i.e. properly
    //                           formatted and one trailer per line).

    const delimiter = '1F';
    const delimiterString = String.fromCharCode(parseInt(delimiter, 16));
    const fields = ['%an', '%ae', '%cn', '%ce', '%(trailers:unfold,only)'];
    const format = fields.join(`%x${delimiter}`);

    try {
      const output = await this.exec([
        'log',
        `--format=${format}`,
        '-z',
        '-n',
        String(max),
        ref,
        '--'
      ]);

      return output.split('\0').reduce<GetAuthorsResult>((acc, line) => {
        if (line.length === 0) {
          return acc;
        }

        // Author name, author email, committer name, committer email,
        // trailers.
        const [an, ae, cn, ce, trailers] = line.split(delimiterString);

        let operativeTrailers = trailers
          .split('\n')
          .map((trailer) => trailer.match(CO_AUTHOR_REGEX))
          .filter((match) => match !== null);

        for (let [_, name, email] of operativeTrailers) {
          acc[email] = name;
        }

        acc[ae] = an;
        acc[ce] = cn;

        return acc;
      }, {});
    } catch (err) {
      if (!GitError.is(err)) throw err;
      if (
        /unknown revision/.test(err.stdErr) ||
        /bad revision 'HEAD'/.test(err.stdErr)
      ) {
        return {};
      } else {
        throw err;
      }
    }
  }

  mergeTrailers(
    commitMessage: string,
    trailers: Array<{ token: string; value: string }>
  ) {
    const args = ['interpret-trailers'];
    for (const trailer of trailers) {
      args.push('--trailer', `${trailer.token}=${trailer.value}`);
    }
    return this.exec(args, { stdin: commitMessage });
  }

  readFileFromIndex(filePath: string) {
    return this.exec(['show', `:${toGitPathSep(filePath)}`]);
  }

  /**
   * Merge
   */
  merge(branchName: string) {
    return this.gpgExec(['merge', branchName], { writeOperation: true });
  }

  isMerging(dotGitDir: string) {
    return fileExists(path.join(dotGitDir, 'MERGE_HEAD')).catch(() => false);
  }

  abortMerge() {
    return this.exec(['merge', '--abort'], { writeOperation: true });
  }

  checkoutSide(side: string, paths: string[]) {
    if (paths.length === 0) {
      return Promise.resolve();
    }

    return this.exec(['checkout', `--${side}`, ...paths.map(toGitPathSep)]);
  }

  /*
   * Rebase
   */
  async isRebasing(dotGitDir: string) {
    const results = await Promise.all([
      fileExists(path.join(dotGitDir, 'rebase-merge')),
      fileExists(path.join(dotGitDir, 'rebase-apply'))
    ]);
    return results.some((r) => r);
  }

  /*
   * Remote interactions
   */
  clone(
    remoteUrl: string,
    options: {
      noLocal?: boolean;
      bare?: boolean;
      recursive?: boolean;
      sourceRemoteName?: string;
      signal?: AbortSignal;
    } = {}
  ) {
    const args = ['clone'];
    if (options.noLocal) args.push('--no-local');
    if (options.bare) args.push('--bare');
    if (options.recursive) args.push('--recursive');
    if (options.sourceRemoteName) {
      args.push('--origin', options.sourceRemoteName);
    }
    args.push(remoteUrl, this.workingDir ?? '');

    return this.exec(args, {
      useGitPromptServer: true,
      writeOperation: true,
      signal: options.signal
    });
  }

  fetch(remoteName: string, branchName: string) {
    return this.exec(['fetch', remoteName, branchName], {
      useGitPromptServer: true,
      writeOperation: true
    });
  }

  pull(
    remoteName: string,
    branchName: string,
    options: {
      refSpec?: string;
      ffOnly?: boolean;
    } = {}
  ) {
    const args = ['pull', remoteName, options.refSpec || branchName];
    if (options.ffOnly) {
      args.push('--ff-only');
    }
    return this.gpgExec(args, {
      useGitPromptServer: true,
      writeOperation: true
    });
  }

  push(
    remoteName: string,
    branchName: string,
    options: {
      refSpec?: string;
      ffOnly?: boolean;
      setUpstream?: boolean;
      force?: boolean;
    } = {}
  ) {
    const args = [
      'push',
      remoteName || 'origin',
      options.refSpec || `refs/heads/${branchName}`
    ];
    if (options.setUpstream) args.push('--set-upstream');
    if (options.force) args.push('--force');
    return this.exec(args, { useGitPromptServer: true, writeOperation: true });
  }

  /**
   * Undo Operations
   */
  reset(type: string, revision = 'HEAD') {
    const validTypes = ['soft'];
    if (!validTypes.includes(type)) {
      throw new Error(
        `Invalid type ${type}. Must be one of: ${validTypes.join(', ')}`
      );
    }
    return this.exec(['reset', `--${type}`, revision]);
  }

  deleteRef(ref: string) {
    return this.exec(['update-ref', '-d', ref]);
  }

  /**
   * Branches
   */
  checkout(
    branchName: string,
    options: {
      createNew?: boolean;
      startPoint?: string;
      track?: boolean;
    } = {}
  ) {
    const args = ['checkout'];
    if (options.createNew) {
      args.push('-b');
    }
    args.push(branchName);
    if (options.startPoint) {
      if (options.track) {
        args.push('--track');
      }
      args.push(options.startPoint);
    }

    return this.exec(args, { writeOperation: true });
  }

  async getBranches(): Promise<GetBranchesResult[]> {
    const format = [
      '%(objectname)',
      '%(HEAD)',
      '%(refname:short)',
      '%(upstream)',
      '%(upstream:remotename)',
      '%(upstream:remoteref)',
      '%(push)',
      '%(push:remotename)',
      '%(push:remoteref)'
    ].join('%00');

    const output = await this.exec([
      'for-each-ref',
      `--format=${format}`,
      'refs/heads/**'
    ]);

    return output
      .trim()
      .split(LINE_ENDING_REGEX)
      .map((line) => {
        const [
          sha,
          head,
          name,
          upstreamTrackingRef,
          upstreamRemoteName,
          upstreamRemoteRef,
          pushTrackingRef,
          pushRemoteName,
          pushRemoteRef
        ] = line.split('\0');

        const branch: GetBranchesResult = { name, sha, head: head === '*' };
        if (upstreamTrackingRef || upstreamRemoteName || upstreamRemoteRef) {
          branch.upstream = {
            trackingRef: upstreamTrackingRef,
            remoteName: upstreamRemoteName,
            remoteRef: upstreamRemoteRef
          };
        }
        if (
          branch.upstream ||
          pushTrackingRef ||
          pushRemoteName ||
          pushRemoteRef
        ) {
          branch.push = {
            trackingRef: pushTrackingRef,
            remoteName:
              pushRemoteName || (branch.upstream && branch.upstream.remoteName),
            remoteRef:
              pushRemoteRef || (branch.upstream && branch.upstream.remoteRef)
          };
        }
        return branch;
      });
  }

  async getBranchesWithCommit(
    sha: string,
    options: {
      showLocal?: boolean;
      showRemote?: boolean;
      pattern?: string;
    } = {}
  ) {
    const args = ['branch', '--format=%(refname)', '--contains', sha];
    if (options.showLocal && options.showRemote) {
      args.splice(1, 0, '--all');
    } else if (options.showRemote) {
      args.splice(1, 0, '--remotes');
    }
    if (options.pattern) {
      args.push(options.pattern);
    }
    return (await this.exec(args)).trim().split(LINE_ENDING_REGEX);
  }

  async checkoutFiles(paths: string[], revision?: string) {
    if (paths.length === 0) return null;
    const args = ['checkout'];
    if (revision) {
      args.push(revision);
    }
    return this.exec(args.concat('--', paths.map(toGitPathSep)), {
      writeOperation: true
    });
  }

  async describeHead() {
    let result = await this.exec([
      'describe',
      '--contains',
      '--all',
      '--always',
      'HEAD'
    ]);
    return result.trim();
  }

  /**
   * The short name of the branch HEAD points to, or `null` if HEAD is
   * detached. Unlike `getBranches()`, this works on an unborn branch (e.g.,
   * in a freshly initialized repository with no commits yet).
   */
  async getSymbolicHead(): Promise<string | null> {
    try {
      const output = await this.exec(['symbolic-ref', '--short', '-q', 'HEAD']);
      return output.trim() || null;
    } catch (err) {
      // With `-q`, a detached HEAD exits with code 1 and prints nothing.
      if (GitError.is(err) && err.code === 1) return null;
      throw err;
    }
  }

  async getConfig(
    option: string | string[],
    {
      local
    }: {
      local?: boolean;
    } = {}
  ) {
    let output;
    try {
      let args: string[] = ['config'];
      if (local) {
        args.push('--local');
      }
      args = args.concat(option);
      output = await this.exec(args);
    } catch (err) {
      if (!GitError.is(err)) throw err;
      if (err.code === 1 || err.code === 128) {
        // No matching config found OR --local can only be used inside a git repository
        return null;
      } else {
        throw err;
      }
    }

    return output.trim();
  }

  setConfig(
    option: string,
    value: string,
    {
      replaceAll,
      global,
      add
    }: {
      replaceAll?: boolean;
      global?: boolean;
      /** Adds another value to a multi-valued key instead of replacing it. */
      add?: boolean;
    } = {}
  ) {
    let args = ['config'];
    if (replaceAll) {
      args.push('--replace-all');
    }
    if (global) {
      args.push('--global');
    }
    if (add) {
      args.push('--add');
    }
    args = args.concat(option, value);
    return this.exec(args, { writeOperation: true });
  }

  unsetConfig(option: string) {
    return this.exec(['config', '--unset', option], { writeOperation: true });
  }

  async getRemotes() {
    let output = await this.getConfig(['--get-regexp', '^remote\\..*\\.url$'], {
      local: true
    });
    if (!output) {
      return [];
    }

    output = output.trim();
    if (!output.length) {
      return [];
    }
    return output.split('\n').map((line) => {
      const [_, name, url] = line.match(/^remote\.(.*)\.url (.*)$/) ?? [
        '',
        '',
        ''
      ];
      return { name, url };
    });
  }

  addRemote(name: string, url: string) {
    return this.exec(['remote', 'add', name, url]);
  }

  async createBlob({
    filePath,
    stdin
  }: { filePath?: string; stdin?: string } = {}) {
    let output;
    if (filePath) {
      // A missing file has no blob: callers record it as absent (e.g., a
      // deleted file in the discard history).
      if (
        this.workingDir !== null &&
        !(await fs.pathExists(path.join(this.workingDir, filePath)))
      ) {
        return null;
      }
      output = (
        await this.exec(['hash-object', '-w', filePath], {
          writeOperation: true
        })
      ).trim();
    } else if (stdin) {
      output = (
        await this.exec(['hash-object', '-w', '--stdin'], {
          stdin,
          writeOperation: true
        })
      ).trim();
    } else {
      throw new Error('Must supply file path or stdin');
    }
    return output;
  }

  async expandBlobToFile(absFilePath: string, sha: string) {
    const output = await this.exec(['cat-file', '-p', sha]);
    await fs.writeFile(absFilePath, output, { encoding: 'utf8' });
    return absFilePath;
  }

  async getBlobContents(sha: string) {
    return await this.exec(['cat-file', '-p', sha]);
  }

  async mergeFile(
    oursPath: string,
    commonBasePath: string,
    theirsPath: string,
    resultPath: string
  ): Promise<MergeResult> {
    const args = [
      'merge-file',
      '-p',
      oursPath,
      commonBasePath,
      theirsPath,
      '-L',
      'current',
      '-L',
      'after discard',
      '-L',
      'before discard'
    ];
    let output;
    let conflict = false;
    try {
      output = await this.exec(args);
    } catch (e) {
      if (e instanceof GitError && e.code === 1) {
        output = e.stdOut;
        conflict = true;
      } else {
        throw e;
      }
    }

    // Interpret a relative `resultPath` as relative to the repository working
    // directory for consistency with the other arguments.
    const resolvedResultPath = path.resolve(this.workingDir!, resultPath);
    await fs.writeFile(resolvedResultPath, output, { encoding: 'utf8' });

    return { filePath: oursPath, resultPath, conflict };
  }

  /**
   * Writes a file's conflict stages to the index. A missing SHA (e.g., for a
   * deleted side) leaves that stage out.
   */
  async writeMergeConflictToIndex(
    filePath: string,
    commonBaseSha: string | null | undefined,
    oursSha: string | null | undefined,
    theirsSha: string | null | undefined
  ) {
    const gitFilePath = toGitPathSep(filePath);
    const fileMode = await this.getFileMode(filePath);
    // The null OID must match the repository's hash length (40 characters for
    // SHA-1, 64 for SHA-256), so take it from whichever SHA we were given.
    const sampleSha = commonBaseSha || oursSha || theirsSha;
    const nullSha = '0'.repeat(sampleSha ? sampleSha.length : 40);
    let indexInfo = `0 ${nullSha}\t${gitFilePath}\n`;
    if (commonBaseSha) {
      indexInfo += `${fileMode} ${commonBaseSha} 1\t${gitFilePath}\n`;
    }
    if (oursSha) {
      indexInfo += `${fileMode} ${oursSha} 2\t${gitFilePath}\n`;
    }
    if (theirsSha) {
      indexInfo += `${fileMode} ${theirsSha} 3\t${gitFilePath}\n`;
    }
    return this.exec(['update-index', '--index-info'], {
      stdin: indexInfo,
      writeOperation: true
    });
  }

  async getFileMode(filePath: string) {
    const output = await this.exec([
      'ls-files',
      '--stage',
      '--',
      toGitPathSep(filePath)
    ]);
    if (output) {
      return output.slice(0, 6);
    } else {
      const isExecutable = await isFileExecutable(
        path.join(this.workingDir!, filePath)
      );
      const isSymlink = await isFileSymlink(
        path.join(this.workingDir!, filePath)
      );
      if (isSymlink) {
        return File.modes.SYMLINK;
      } else if (isExecutable) {
        return File.modes.EXECUTABLE;
      } else {
        return File.modes.NORMAL;
      }
    }
  }

  destroy() {
    this.commandQueue.dispose();
  }
}
