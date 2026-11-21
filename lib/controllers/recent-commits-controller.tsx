import { CommandRegistry, Workspace } from 'atom';
import { createSignal, onCleanup, useContext } from 'solid-js';

import { AbstractCommit } from '../models/commit';
import Repository from '../models/repository';

import { FocusableGroupContext } from '../focusable-group';
import CommitDetailItem from '../items/commit-detail-item';
import RecentCommitsView, { RECENT_COMMIT } from '../views/recent-commits-view';

interface RecentCommitsControllerProps {
  commits: AbstractCommit[];
  isLoading: boolean;
  repository: Repository;

  commands: CommandRegistry;
  workspace: Workspace;

  undoLastCommit(): unknown;
}

export default function RecentCommitsController(
  props: RecentCommitsControllerProps
) {
  const [selectedCommitSha, setSelectedCommitSha] = createSignal<string>('');

  // When a commit from this repository becomes the active pane item, select
  // it in the list.
  const updateSelectedCommit = () => {
    let workdir = props.repository.getWorkingDirectoryPath();
    if (!workdir) return;
    let activeItem = props.workspace.getActivePaneItem();
    if (!(activeItem instanceof CommitDetailItem)) return;
    if (activeItem.getWorkingDirectory() !== workdir) return;
    if (activeItem.getSha() !== selectedCommitSha()) {
      setSelectedCommitSha(activeItem.getSha());
    }
  };

  const activeItemSubscription = props.workspace.onDidChangeActivePaneItem(
    updateSelectedCommit
  );
  onCleanup(() => activeItemSubscription.dispose());

  const focusGroup = useContext(FocusableGroupContext);

  const openCommit = async ({
    sha,
    preserveFocus
  }: {
    sha: string;
    preserveFocus?: boolean;
  }) => {
    console.log('[RecentCommitsController] openCommit:', sha);
    let workdir = props.repository.getWorkingDirectoryPath();
    if (!workdir) {
      console.error(`[RecentCommitsController] No workdir!`);
      return;
    }
    let uri = CommitDetailItem.buildURI(workdir, sha);
    console.log('[RecentCommitsController] Opening URI:', uri);
    let item = await props.workspace.open(uri, { pending: true });
    if (preserveFocus && item instanceof CommitDetailItem) {
      item.preventFocus();
      void focusGroup?.focus(RECENT_COMMIT);
    }
  };

  const selectedCommitIndex = () => {
    return props.commits.findIndex((c) => c.getSha() === selectedCommitSha());
  };

  const setSelectedCommitIndex = (
    newIndex: number | ((prev: number) => number)
  ) => {
    let newValue: number;
    if (typeof newIndex === 'function') {
      newValue = newIndex(selectedCommitIndex());
    } else {
      newValue = newIndex;
    }
    let commit = props.commits[newValue];
    if (!commit) return;
    return setSelectedCommitSha(commit.getSha());
  };

  const selectNextCommit = () => setSelectedCommitIndex((prev) => prev + 1);
  const selectPreviousCommit = () =>
    setSelectedCommitIndex((prev) => Math.max(prev - 1, 0));

  let refCommitsView: HTMLDivElement | undefined;

  return (
    <RecentCommitsView
      ref={refCommitsView}
      commits={props.commits}
      isLoading={props.isLoading}
      undoLastCommit={props.undoLastCommit}
      openCommit={openCommit}
      selectNextCommit={selectNextCommit}
      selectPreviousCommit={selectPreviousCommit}
      selectedCommitSha={selectedCommitSha()}
      commands={props.commands}
      clipboard={atom.clipboard}
    />
  );
}
