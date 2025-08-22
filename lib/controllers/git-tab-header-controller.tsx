import { createEffect, createSignal, on, onCleanup } from 'solid-js';
import { CompositeDisposable } from 'atom';
import { AbstractAuthor, NULL_AUTHOR } from '../models/author';
import GitTabHeaderView from '../views/git-tab-header-view';

// getCommitter: PropTypes.func.isRequired,
//
// // Workspace
// currentWorkDir: PropTypes.string,
// getCurrentWorkDirs: PropTypes.func.isRequired,
// changeWorkingDirectory: PropTypes.func.isRequired,
// contextLocked: PropTypes.bool.isRequired,
// setContextLock: PropTypes.func.isRequired,
//
// // Event Handlers
// onDidClickAvatar: PropTypes.func.isRequired,
// onDidChangeWorkDirs: PropTypes.func.isRequired,
// onDidUpdateRepo: PropTypes.func.isRequired,

interface GitTabHeaderController {
  getCommitter(): Promise<AbstractAuthor>
  getCurrentWorkDirs(): Promise<Iterable<string>>
  changeWorkingDirectory(): void

  currentWorkDir?: string
  contextLocked: boolean
  setContextLock(newContextLock: boolean | null): void

  onDidClickAvatar: (event: MouseEvent) => unknown
  onDidChangeWorkDirs: (event: Event) => unknown
  onDidUpdateRepo: (event: Event) => unknown
}

export default function GitTabHeaderController(props) {
  const [currentWorkDirs, setCurrentWorkDirs] = createSignal(props.getCurrentWorkDirs());
  const [committer, setCommitter] = createSignal<AbstractAuthor>(NULL_AUTHOR);
  const [changingLock, setChangingLock] = createSignal<boolean | null>(null);
  const [changingWorkDir, setChangingWorkDir] = createSignal(null);

  let sub = new CompositeDisposable();

  // onMount(() => {
  // });

  const handleGetCommitterUpdate = async (getCommitter) => {
    sub.dispose();
    sub = new CompositeDisposable();
    sub.add(props.onDidChangeWorkDirs(resetWorkDirs));
    sub.add(props.onDidUpdateRepo(fetchCommitter));
    await fetchCommitter(getCommitter);
  };

  const fetchCommitter = async (getCommitter) => {
    let newCommitter = await getCommitter();
    console.log('[GitTabHeaderController] setting new committer:', newCommitter);
    setCommitter(newCommitter);
  };

  const fetchCurrentWorkDirs = async (getCurrentWorkDirs) => {
    setCurrentWorkDirs(await getCurrentWorkDirs());
  };

  createEffect(() => {
    console.log('[GitTabHeaderController] Committer changed to:', props.getCommitter);
    handleGetCommitterUpdate(props.getCommitter);
  });

  createEffect(() => fetchCurrentWorkDirs(props.getCurrentWorkDirs));

  // createEffect((prevGetCommitter) => {
  //   sub.dispose();
  //   sub = new CompositeDisposable();
  //   sub.add(props.onDidChangeWorkDirs(resetWorkDirs));
  //   sub.add(props.onDidUpdateRepo(updateCommitter));
  //   // updateCommitter();
  //   if (props.getCommitter !== prevGetCommitter) {
  //     updateCommitter();
  //   }
  //   return props.getCommitter;
  // }, props.getCommitter);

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

  const handleWorkDirSelect = async (event) => {
    if (changingWorkDir() !== null) return;
    const nextWorkDir = event.target.value;
    try {
      setChangingWorkDir(nextWorkDir);
      await props.changeWorkingDirectory(nextWorkDir);
    } finally {
      setChangingWorkDir(null);
    }
  };

  const resetWorkDirs = () => setCurrentWorkDirs([]);

  const getWorkDir = () => {
    return changingWorkDir() ?? props.currentWorkDir;
  };

  const getLocked = () => {
    return changingLock() ?? props.contextLocked;
  };

  const updateCommitter = async () => {
    let committer = await props.getCommitter() ?? NULL_AUTHOR;
    setCommitter(committer);
  };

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
