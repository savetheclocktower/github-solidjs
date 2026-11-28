import { Disposable } from 'atom';
import { createEffect, createSignal, on, onCleanup } from 'solid-js';

import { AbstractAuthor } from '../models/author';

import { eventHasTargetValue } from '../helpers';
import Console from '../utils/console';
import GithubTabHeaderView from '../views/github-tab-header-view';

const DEBUG = false;
const CONSOLE = new Console('[GithubTabHeaderController]', { enabled: DEBUG });

interface GithubTabHeaderControllerProps {
  user: AbstractAuthor;

  // Workspace
  currentWorkDir?: string;
  contextLocked: boolean;
  changeWorkingDirectory(workdir: string): unknown;
  setContextLock(workdir: string, nextLock: boolean): unknown;
  getCurrentWorkDirs(): Iterable<string>;

  // Event handlers
  onDidChangeWorkDirs(callback: () => unknown): Disposable;
}

export default function GithubTabHeaderController(
  props: GithubTabHeaderControllerProps
) {
  CONSOLE.log(
    'Rendering with props:',
    props,
    'and workdirs',
    props.getCurrentWorkDirs()
  );
  let [changingLock, setChangingLock] = createSignal<boolean | null>(null);
  let [changingWorkDir, setChangingWorkDir] = createSignal<string | null>(null);
  let [currentWorkDirs, setCurrentWorkDirs] = createSignal<Iterable<string>>(
    props.getCurrentWorkDirs()
  );

  createEffect(() => {
    CONSOLE.log('currentWorkDirs signal is', currentWorkDirs());
  });

  let sub: Disposable = new Disposable();

  const resetWorkDirs = () => {
    CONSOLE.log('New work dirs are', props.getCurrentWorkDirs());
    setCurrentWorkDirs(props.getCurrentWorkDirs());
  };

  createEffect(
    on(
      () => props.onDidChangeWorkDirs,
      (onDidChangeWorkDirs) => {
        sub.dispose();
        sub = onDidChangeWorkDirs(resetWorkDirs);
      }
    )
  );

  onCleanup(() => sub.dispose());

  const workDir = () =>
    changingWorkDir() !== null ? changingWorkDir() : props.currentWorkDir;

  const contextLocked = () =>
    changingLock() !== null ? changingLock() : props.contextLocked;

  const handleLockToggle = async () => {
    if (changingLock() !== null) return;
    let workdir = workDir();
    if (typeof workdir !== 'string') return;

    const nextLock = !props.contextLocked;

    try {
      setChangingLock(nextLock);
      await props.setContextLock(workdir, nextLock);
    } finally {
      setChangingLock(null);
    }
  };

  const handleWorkDirChange = async (event: Event) => {
    if (!eventHasTargetValue(event)) return;
    if (changingWorkDir() !== null) return;

    let nextWorkDir = event.target.value;
    try {
      setChangingWorkDir(nextWorkDir);
      await props.changeWorkingDirectory(nextWorkDir);
    } finally {
      setChangingWorkDir(null);
    }
  };

  return (
    <GithubTabHeaderView
      user={props.user}
      workdir={workDir()!}
      workdirs={currentWorkDirs()}
      contextLocked={contextLocked()!}
      changingWorkDir={changingWorkDir() !== null}
      changingLock={changingLock() !== null}
      handleWorkDirChange={handleWorkDirChange}
      handleLockToggle={handleLockToggle}
    />
  );
}
