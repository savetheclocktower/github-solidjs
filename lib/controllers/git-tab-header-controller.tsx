import { CompositeDisposable, Disposable } from 'atom';
import { createEffect, createSignal, on, onCleanup, onMount } from 'solid-js';

import { AbstractAuthor, NULL_AUTHOR } from '../models/author';
import { DidChangeContextEvent } from '../models/workdir-context-pool';

import GitTabHeaderView from '../views/git-tab-header-view';

interface GitTabHeaderControllerProps {
  getCommitter(): Promise<AbstractAuthor>;

  // Workspace
  currentWorkDir?: string;
  getCurrentWorkDirs(): Iterable<string> | Promise<Iterable<string>>;
  changeWorkingDirectory(nextWorkDir: string | null): void | Promise<void>;
  contextLocked: boolean;
  setContextLock(
    workdir: string | null,
    newContextLock: boolean | null
  ): void | Promise<void>;

  // Event Handlers
  onDidClickAvatar: (event: MouseEvent) => unknown;
  onDidChangeWorkDirs: (
    callback: (event: DidChangeContextEvent) => unknown
  ) => Disposable;
  onDidUpdateRepo: (callback: () => unknown) => Disposable;
}

export default function GitTabHeaderController(
  props: GitTabHeaderControllerProps
) {
  const [currentWorkDirs, setCurrentWorkDirs] = createSignal<string[]>([]);
  const [committer, setCommitter] = createSignal<AbstractAuthor>(NULL_AUTHOR);
  const [changingLock, setChangingLock] = createSignal<boolean | null>(null);
  const [changingWorkDir, setChangingWorkDir] = createSignal<string | null>(
    null
  );

  let sub = new CompositeDisposable();

  createEffect(
    on(
      // Whenever the `getCommitter` function or either of the event handlers
      // changes, set up these subscriptions again.
      [
        () => props.onDidChangeWorkDirs,
        () => props.onDidUpdateRepo,
        () => props.getCommitter
      ],
      ([onDidChangeWorkDirs, onDidUpdateRepo, getCommitter]) => {
        sub.dispose();
        sub = new CompositeDisposable();
        sub.add(
          onDidChangeWorkDirs(resetWorkDirs),
          onDidUpdateRepo(() => fetchCommitter(getCommitter))
        );
      }
    )
  );

  const fetchCommitter = async (
    getCommitter: GitTabHeaderControllerProps['getCommitter']
  ) => {
    let newCommitter = await getCommitter();
    setCommitter(newCommitter);
  };
  // Whenever the `getCommitter` function prop changes, it should trigger a new
  // retrieval of the committer for storing locally.
  createEffect(() => fetchCommitter(props.getCommitter));

  const fetchCurrentWorkDirs = async (
    getCurrentWorkDirs: GitTabHeaderControllerProps['getCurrentWorkDirs']
  ) => {
    setCurrentWorkDirs(Array.from(await getCurrentWorkDirs()));
  };
  // Whenever the `getCurrentWorkDirs` function prop changes, it should trigger
  // a new retrieval of the current work directories for storing locally.
  createEffect(() => fetchCurrentWorkDirs(props.getCurrentWorkDirs));

  onCleanup(() => sub.dispose());

  const handleLockToggle = async () => {
    if (changingLock() !== null) return;
    let nextLock = !props.contextLocked;
    try {
      setChangingLock(nextLock);
      await props.setContextLock(getWorkDir(), nextLock);
    } finally {
      setChangingLock(null);
    }
  };

  const handleWorkDirSelect = async (event: Event) => {
    if (changingWorkDir() !== null) return;
    let { target } = event;
    if (!target || !(target instanceof HTMLInputElement)) return;
    const nextWorkDir: string = target?.value;
    try {
      setChangingWorkDir(nextWorkDir);
      await props.changeWorkingDirectory(nextWorkDir);
    } finally {
      setChangingWorkDir(null);
    }
  };

  const resetWorkDirs = (_event: unknown) => setCurrentWorkDirs([]);

  const getWorkDir = () => {
    return changingWorkDir() ?? props.currentWorkDir ?? null;
  };

  const getLocked = () => {
    return changingLock() ?? props.contextLocked;
  };

  const updateCommitter = async () => {
    let committer = (await props.getCommitter()) ?? NULL_AUTHOR;
    setCommitter(committer);
  };

  onMount(() => {
    updateCommitter();
  });

  return (
    <GitTabHeaderView
      committer={committer()}
      // Workspace
      workdir={getWorkDir()}
      workdirs={currentWorkDirs()}
      contextLocked={getLocked()}
      changingWorkDir={changingWorkDir() !== null}
      changingLock={changingLock() !== null}
      // Event Handlers
      handleAvatarClick={props.onDidClickAvatar}
      handleWorkDirSelect={handleWorkDirSelect}
      handleLockToggle={handleLockToggle}
    />
  );
}
