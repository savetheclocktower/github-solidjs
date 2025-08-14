import { createEffect, createSignal, onCleanup } from 'solid-js';
import { CompositeDisposable } from 'atom';
import { NULL_AUTHOR } from '../models/author';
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
export default function GitTabHeaderController(props) {
  const [currentWorkDirs, setCurrentWorkDirs] = createSignal(props.getCurrentWorkDirs());
  const [committer, setCommitter] = createSignal(NULL_AUTHOR);
  const [changingLock, setChangingLock] = createSignal(null);
  const [changingWorkDir, setChangingWorkDir] = createSignal(null);

  let sub = new CompositeDisposable();

  // onMount(() => {
  // });

  createEffect((prevGetCommitter) => {
    sub.dispose();
    sub = new CompositeDisposable();
    sub.add(props.onDidChangeWorkDirs(resetWorkDirs));
    sub.add(props.onDidUpdateRepo(updateCommitter));
    // updateCommitter();
    if (props.getCommitter !== prevGetCommitter) {
      updateCommitter();
    }
    return props.getCommitter;
  }, props.getCommitter);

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
