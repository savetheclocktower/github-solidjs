import { TextEditor, Workspace } from 'atom';
import DOMPurify from 'dompurify';
import * as fs from 'fs-extra';
import { marked } from 'marked';
import * as os from 'os';
import * as path from 'path';
import { Accessor, Ref } from 'solid-js';
import temp from 'temp';

import { GraphQLEnum } from './graphql/index';
import ChangedFileItem from './items/changed-file-item';
import Author, { AbstractAuthor } from './models/author';
import Repository from './models/repository';
import { PACKAGE_NAME } from './package-config';
import { RefCallback } from './utils/types';

type ReactionContent = GraphQLEnum<'ReactionContent'>;

let DUGITE_PATH: string;
const SHARED_MODULE_PATHS = new Map();

export async function wait(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function descriptorsFromProto(proto: any) {
  return Object.getOwnPropertyNames(proto).reduce((acc, name) => {
    Object.assign(acc, {
      [name]: Reflect.getOwnPropertyDescriptor(proto, name)
    });
    return acc;
  }, {});
}

function isRoot(dir: string) {
  return path.resolve(dir, '..') === dir;
}

export function EMPTY_FUNCTION() {}

export const LINE_ENDING_REGEX = /\r?\n/;
export const CO_AUTHOR_REGEX = /^co-authored-by. (.+?) <(.+?)>$/i;
export const PAGE_SIZE = 50;
export const PAGINATION_WAIT_TIME_MS = 100;
export const CHECK_SUITE_PAGE_SIZE = 10;
export const CHECK_RUN_PAGE_SIZE = 20;
export const NBSP_CHARACTER = '\u00a0';
export const GHOST_USER = {
  login: 'ghost',
  avatarUrl: 'https://avatars1.githubusercontent.com/u/10137?v=4',
  url: 'https://github.com/ghost'
};

export const classNameForStatus = {
  added: 'added',
  deleted: 'removed',
  modified: 'modified',
  typechange: 'modified',
  equivalent: 'ignored'
};

function isPresentInClassNameForStatus(
  status: string
): status is keyof typeof classNameForStatus {
  if (!(status in classNameForStatus)) {
    return false;
  }
  return true;
}

export function getClassNameForStatus(status: string) {
  if (!isPresentInClassNameForStatus(status)) return '';
  return classNameForStatus[status];
}

export const reactionTypeToEmoji: Record<ReactionContent, string> = {
  THUMBS_UP: '👍',
  THUMBS_DOWN: '👎',
  LAUGH: '😆',
  HOORAY: '🎉',
  CONFUSED: '😕',
  HEART: '❤️',
  ROCKET: '🚀',
  EYES: '👀'
};

export function autobind(self: any, ...methods: string[]) {
  for (const method of methods) {
    if (typeof self[method] !== 'function') {
      throw new Error(`Unable to autobind method ${method}`);
    }
    self[method] = self[method].bind(self);
  }
}

let packageRoot: string | null = null;

/**
 * The directory containing this package's `package.json` (and its `bin/`,
 * `worker/`, and so on).
 *
 * Found by walking up from this file, because the depth varies: the built
 * file lives in `dist/lib/`, but specs and type checks see `lib/`. (A fixed
 * `path.resolve(__dirname, '..')` pointed at `dist/` in the built package.)
 */
export function getPackageRoot() {
  if (packageRoot !== null) return packageRoot;

  let { resourcePath } = atom.getLoadSettings();
  if (!path.isAbsolute(__dirname)) {
    // Required from Pulsar's startup snapshot; only bundled packages are.
    return (packageRoot = path.join(
      resourcePath,
      'node_modules',
      PACKAGE_NAME
    ));
  }

  let dir = __dirname;
  for (;;) {
    let manifest = path.join(dir, 'package.json');
    if (
      fs.existsSync(manifest) &&
      fs.readJsonSync(manifest, { throws: false })?.name === PACKAGE_NAME
    ) {
      break;
    }
    let parent = path.dirname(dir);
    if (parent === dir) {
      throw new Error(`Could not find the ${PACKAGE_NAME} package root`);
    }
    dir = parent;
  }

  // Files in an `.asar` archive that need to run as real files are unpacked
  // alongside it; only bundled packages live there.
  if (path.extname(resourcePath) === '.asar' && dir.startsWith(resourcePath)) {
    dir = path.join(`${resourcePath}.unpacked`, 'node_modules', PACKAGE_NAME);
  }
  return (packageRoot = dir);
}

export function getAtomAppName() {
  /*
  // Old Atom logic (restore this if we make release channel specific binaries)
  const match = atom.getVersion().match(/-([A-Za-z]+)(\d+|-)/);
  if (match) {
    const channel = match[1];
    return `Pulsar ${channel.charAt(0).toUpperCase() + channel.slice(1)} Helper`;
  }

  return 'Pulsar Helper';
  */
  return `${atom?.branding?.name ?? 'Pulsar'} Helper`;
}

export function getAtomHelperPath() {
  if (process.platform === 'darwin') {
    const appName = getAtomAppName();
    // @ts-ignore `resourcesPath` is Electron-specific
    return path.resolve(
      process.resourcesPath,
      '..',
      'Frameworks',
      `${appName}.app`,
      'Contents',
      'MacOS',
      appName
    );
  } else {
    return process.execPath;
  }
}

export function getDugitePath() {
  if (!DUGITE_PATH) {
    DUGITE_PATH = require.resolve('dugite');
    if (!path.isAbsolute(DUGITE_PATH)) {
      // Assume we're snapshotted
      const { resourcePath } = atom.getLoadSettings();
      if (path.extname(resourcePath) === '.asar') {
        DUGITE_PATH = path.join(
          `${resourcePath}.unpacked`,
          'node_modules',
          'dugite'
        );
      } else {
        DUGITE_PATH = path.join(resourcePath, 'node_modules', 'dugite');
      }
    }
  }

  return DUGITE_PATH;
}

export function getSharedModulePath(relPath: string) {
  let initialPath = path.resolve(__dirname);
  while (path.basename(initialPath) !== 'dist') {
    initialPath = path.resolve(initialPath, '..');
  }
  let modulePath = SHARED_MODULE_PATHS.get(relPath);
  if (!modulePath) {
    modulePath = require.resolve(
      path.join(__dirname, 'lib', 'shared', relPath)
    );
    if (!path.isAbsolute(modulePath)) {
      // Assume we're snapshotted
      const { resourcePath } = atom.getLoadSettings();
      modulePath = path.join(resourcePath, modulePath);
    }

    SHARED_MODULE_PATHS.set(relPath, modulePath);
  }

  return modulePath;
}

export function isBinary(data: string) {
  for (let i = 0; i < 50; i++) {
    const code = data.charCodeAt(i);
    // Char code 65533 is the "replacement character";
    // 8 and below are control characters.
    if (code === 65533 || code < 9) {
      return true;
    }
  }

  return false;
}

/**
 * Takes an array of targets and returns a proxy. The proxy intercepts
 * property accessor calls and returns the value of that property on the
 * first object in `targets` where the target implements that property.
 */
export function firstImplementer<TDesiredType = unknown>(...targets: any[]) {
  let result = new Proxy(
    { __implementations: targets },
    {
      get(target, name) {
        // A special method that can be used to retrieve all the targets.
        if (name === 'getImplementers') {
          return () => targets;
        }

        if (Reflect.has(target, name)) {
          return Reflect.get(target, name);
        }

        const firstValidTarget = targets.find((t) => Reflect.has(t, name));
        if (firstValidTarget) {
          return firstValidTarget[name];
        } else {
          return undefined;
        }
      },

      set(target, name, value) {
        const firstValidTarget = targets.find((t) => Reflect.has(t, name));
        if (firstValidTarget) {
          return (firstValidTarget[name] = value);
        } else {
          return Reflect.set(target, name, value);
        }
      },

      // Used by sinon
      has(_target, name) {
        if (name === 'getImplementers') {
          return true;
        }

        return targets.some((t) => Reflect.has(t, name));
      },

      // Used by sinon
      getOwnPropertyDescriptor(target, name) {
        const firstValidTarget = targets.find((t) =>
          Reflect.getOwnPropertyDescriptor(t, name)
        );
        const compositeOwnPropertyDescriptor = Reflect.getOwnPropertyDescriptor(
          target,
          name
        );
        if (firstValidTarget) {
          return Reflect.getOwnPropertyDescriptor(firstValidTarget, name);
        } else if (compositeOwnPropertyDescriptor) {
          return compositeOwnPropertyDescriptor;
        } else {
          return undefined;
        }
      },

      // Used by sinon
      getPrototypeOf(_target) {
        return targets.reduceRight((acc, t) => {
          return Object.create(
            acc,
            descriptorsFromProto(Object.getPrototypeOf(t))
          );
        }, Object.prototype);
      }
    }
  );

  return result as TDesiredType;
}

export function isValidWorkdir(dir: string) {
  return dir !== os.homedir() && !isRoot(dir);
}

export function getTempDir(
  options: {
    symlinkOk?: boolean;
    dir?: string;
    prefix?: string;
  } = {}
): Promise<string> {
  temp.track();

  return new Promise((resolve, reject) => {
    temp.mkdir(options, (tempError, folder) => {
      if (tempError) {
        reject(tempError);
        return;
      }

      if (options.symlinkOk) {
        resolve(folder);
      } else {
        fs.realpath(folder, (realError, rpath) =>
          realError ? reject(realError) : resolve(rpath)
        );
      }
    });
  });
}

export async function fileExists(absoluteFilePath: string) {
  try {
    await fs.access(absoluteFilePath);
    return true;
  } catch (e) {
    if (!isErrorWithCode(e)) throw e;
    if (e.code === 'ENOENT') {
      return false;
    }

    throw e;
  }
}

export async function isFileExecutable(absoluteFilePath: string) {
  const stat = await fs.stat(absoluteFilePath);
  return stat.mode & fs.constants.S_IXUSR;
}

export async function isFileSymlink(absoluteFilePath: string) {
  const stat = await fs.lstat(absoluteFilePath);
  return stat.isSymbolicLink();
}

export function shortenSha(sha: string) {
  return sha.slice(0, 8);
}

/**
 * Apply any platform-specific munging to a path before presenting it as a
 * git environment variable or option.
 *
 * Convert a Windows-style "C:\foo\bar\baz" path to a "/c/foo/bar/baz" UNIX-y
 * path that the sh.exe used to execute git's credential helpers will
 * understand.
 */
export function normalizeGitHelperPath(inPath: string) {
  if (process.platform === 'win32') {
    return inPath.replace(/\\/g, '/').replace(/^([^:]+):/, '/$1');
  } else {
    return inPath;
  }
}

/**
 * On Windows, git commands report paths with / delimiters. Convert them to
 * \-delimited paths so that Atom unifromly treats paths with native path
 * separators.
 */
export function toNativePathSep(rawPath: string): string {
  if (process.platform !== 'win32') {
    return rawPath;
  } else {
    return rawPath.split('/').join(path.sep);
  }
}

/**
 * Convert Windows paths back to /-delimited paths to be presented to git.
 */
export function toGitPathSep(rawPath: string | null | undefined) {
  if (!rawPath) return '';
  if (process.platform !== 'win32') {
    return rawPath;
  } else {
    return rawPath.split(path.sep).join('/');
  }
}

export function filePathEndsWith(filePath: string, ...segments: string[]) {
  return filePath.endsWith(path.join(...segments));
}

/**
 * Turns an array of things @kuychaco cannot eat
 * into a sentence containing things @kuychaco cannot eat
 *
 * ['toast'] => 'toast'
 * ['toast', 'eggs'] => 'toast and eggs'
 * ['toast', 'eggs', 'cheese'] => 'toast, eggs, and cheese'
 *
 * Oxford comma included because you're wrong, shut up.
 */
export function toSentence(array: string[]) {
  const len = array.length;
  if (len === 1) {
    return `${array[0]}`;
  } else if (len === 2) {
    return `${array[0]} and ${array[1]}`;
  }

  return array.reduce<string>((acc, item, idx) => {
    if (idx === 0) {
      return `${item}`;
    } else if (idx === len - 1) {
      return `${acc}, and ${item}`;
    } else {
      return `${acc}, ${item}`;
    }
  }, '');
}

export function pushAtKey<K, V>(map: Map<K, V[]>, key: K, value: V) {
  let existing = map.get(key);
  if (!existing) {
    existing = [];
    map.set(key, existing);
  }
  existing.push(value);
}

// Repository and workspace helpers
export function getCommitMessagePath(repository: Repository) {
  let workdir = repository.getGitDirectoryPath();
  if (!workdir) throw new Error('No path for git repository');
  return path.join(workdir, 'ATOM_COMMIT_EDITMSG');
}

export function getCommitMessageEditors(
  repository: Repository,
  workspace: Workspace
) {
  if (!repository.isPresent()) {
    return [];
  }
  return workspace
    .getTextEditors()
    .filter((editor) => editor.getPath() === getCommitMessagePath(repository));
}

export function getFilePatchPaneItems(
  { onlyStaged, empty }: { onlyStaged?: boolean; empty?: boolean } = {},
  workspace: Workspace
) {
  return workspace
    .getPaneItems()
    .filter((item): item is ChangedFileItem => item instanceof ChangedFileItem)
    .filter((item) => {
      if (onlyStaged) return item.getStagingStatus() === 'staged';
      if (empty) return item.isEmpty();
      return true;
    });
}

export function destroyFilePatchPaneItems(
  { onlyStaged = true }: { onlyStaged?: boolean } = {},
  workspace: Workspace
) {
  const itemsToDestroy = getFilePatchPaneItems({ onlyStaged }, workspace);
  itemsToDestroy.forEach((item) => item.destroy());
}

export function destroyEmptyFilePatchPaneItems(workspace: Workspace) {
  const itemsToDestroy = getFilePatchPaneItems({ empty: true }, workspace);
  itemsToDestroy.forEach((item) => item.destroy());
}

export function extractCoAuthorsAndRawCommitMessage(commitMessage: string) {
  const messageLines: string[] = [];
  const coAuthors: AbstractAuthor[] = [];

  for (const line of commitMessage.split(LINE_ENDING_REGEX)) {
    const match = line.match(CO_AUTHOR_REGEX);
    if (match) {
      const [_, name, email] = match;
      coAuthors.push(new Author(email, name));
    } else {
      messageLines.push(line);
    }
  }

  return { message: messageLines.join('\n'), coAuthors };
}

// Set functions
export function equalSets<T>(left: Set<T>, right: Set<T>) {
  if (left.size !== right.size) {
    return false;
  }

  for (const each of left) {
    if (!right.has(each)) {
      return false;
    }
  }

  return true;
}

export function blankLabel() {
  return NBSP_CHARACTER;
}

// Markdown and HTML

/**
 * Renders Markdown to HTML. The result is NOT sanitized: raw HTML in the
 * Markdown passes through. Insert it only via `sanitizeHTML`.
 */
export function renderMarkdown(md: string): string {
  return marked.parse(md, { async: false, silent: true });
}

/**
 * Sanitizes untrusted HTML (GitHub's rendered HTML, or rendered Markdown) for
 * insertion into the DOM.
 *
 * Pulsar renders with Node integration and no context isolation, so script
 * execution here means code execution on the user's machine. GitHub
 * sanitizes the HTML it sends, but we don't rely on that alone.
 *
 * Returns a `DocumentFragment` rather than a string, so the sanitized tree is
 * exactly what gets inserted: serializing it and parsing it again (e.g. via
 * `innerHTML`) is what mutation XSS exploits.
 */
export function sanitizeHTML(html: string): DocumentFragment {
  return DOMPurify.sanitize(html, { RETURN_DOM_FRAGMENT: true });
}

// Text

export function pluralize(count: number, singular: string, plural: string) {
  let noun = count === 1 ? singular : plural;
  return `${count} ${noun}`;
}

export function pluralizeWord(count: number, singular: string, plural: string) {
  return count === 1 ? singular : plural;
}

export function titleize(str: string) {
  return `${str[0].toUpperCase()}${str.slice(1)}`;
}

export type ErrorWithCode = Error & { code: string | number };

export function isErrorWithCode(item: unknown): item is ErrorWithCode {
  if (!(item instanceof Error)) return false;
  if (
    !('code' in item) ||
    (typeof item.code !== 'string' && typeof item.code !== 'number')
  )
    return false;
  return true;
}

export function isTextEditor(item: any): item is TextEditor {
  return item instanceof TextEditor;
}

/**
 * Deliver `value` to a ref prop. Only a function can receive it. For the `ref`
 * prop, Solid's compiler turns a parent's `ref={variable}` into one; any other
 * prop name must be given a function (see `RefCallback`).
 */
export function assignRef<T>(ref: Ref<T> | undefined, value: T) {
  if (typeof ref === 'function') (ref as RefCallback<T>)(value);
}

/**
 * Combines several ref callbacks into one, for elements that need more than
 * one ref (e.g., a local variable and a `focusStop`).
 */
export function mergeRefs<T>(...refs: Array<((value: T) => void) | undefined>) {
  return (value: T) => {
    for (let ref of refs) ref?.(value);
  };
}

export function debounce<TReturnType, TParameters extends unknown[]>(
  fn: (...args: TParameters) => TReturnType,
  waitMs: number
) {
  let timeout: ReturnType<typeof setTimeout>;
  return (...args: Parameters<typeof fn>) => {
    return new Promise<TReturnType>((resolve) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        resolve(fn(...args));
      }, waitMs);
    });
  };
}

export function eventHasElementTarget(
  item: Event
): item is Event & { target: EventTarget & HTMLElement } {
  if (!item.target) return false;
  return item.target instanceof HTMLElement;
}

export function eventHasTargetValue(
  item: Event
): item is Event & { target: EventTarget & { value: string } } {
  if (!eventHasElementTarget(item)) return false;
  // Anything with a string `value`: inputs, but also selects and textareas.
  let { target } = item;
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLSelectElement ||
    target instanceof HTMLTextAreaElement
  );
}

export function last<T>(items: T[]): T | undefined {
  if (items.length === 0) return undefined;
  return items[items.length - 1];
}

export function isDisposable(item: any): item is Disposable {
  if (typeof item !== 'object' || item == null) return false;
  return typeof item.dispose === 'function';
}

export function narrow<A, B extends A>(
  accessor: Accessor<A>,
  guard: (v: A) => v is B
): B | null {
  const val = accessor();
  if (guard(val)) {
    return val;
  }
  return null;
}
