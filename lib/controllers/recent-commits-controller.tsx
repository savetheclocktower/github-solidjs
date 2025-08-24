import { CommandRegistry, Workspace } from 'atom';
import { createSignal } from 'solid-js';

import URIPattern from '../atom/uri-pattern';

import Commit from '../models/commit';
import Repository from '../models/repository';

import CommitDetailItem from '../items/commit-detail-item';
import RecentCommitsView from '../views/recent-commits-view';

function paneItemHasURI(item: any): item is { getURI(): string } {
  return 'getURI' in item && typeof item.getURI === 'function';
}

function paneItemCanPreventFocus(
  item: any
): item is { preventFocus(): unknown } {
  return 'preventFocus' in item && typeof item.preventFocus === 'function';
}

interface RecentCommitsControllerProps {
  commits: Commit[];
  isLoading: boolean;
  repository: Repository;

  commands: CommandRegistry;
  workspace: Workspace;

  undoLastCommit(): unknown;
}

export default function RecentCommitsController(
  props: RecentCommitsControllerProps
) {
  const [selectedCommitSha, setSelectedCommitSha] = createSignal('');

  const updateSelectedCommit = () => {
    let workdir = props.repository.getWorkingDirectoryPath();
    if (!workdir) return;
    let activeItem = props.workspace.getActivePaneItem();
    const pattern = new URIPattern(
      decodeURIComponent(CommitDetailItem.buildURI(workdir, '{sha}'))
    );

    if (paneItemHasURI(activeItem)) {
      let match = pattern.matches(activeItem.getURI());
      let { sha } = match.getParams();
      if (match.ok() && sha && sha !== selectedCommitSha()) {
        return setSelectedCommitSha(sha);
      }
    }
  };

  const openCommit = async ({
    sha,
    preserveFocus
  }: {
    sha: string;
    preserveFocus?: boolean;
  }) => {
    let workdir = props.repository.getWorkingDirectoryPath();
    if (!workdir) return;
    let uri = CommitDetailItem.buildURI(workdir, sha);
    let item = await props.workspace.open(uri, { pending: true });
    if (preserveFocus && paneItemCanPreventFocus(item)) {
      item.preventFocus?.();
      setFocus(RecentCommitsController.focus.RECENT_COMMIT);
    }
  };

  const selectedCommitIndex = () => {
    return props.commits.findIndex((c) => c.getSha() === selectedCommitSha());
  };

  const setSelectedCommitIndex = (newIndex) => {
    let commit = props.commits[newIndex];
    if (!commit) return;
    return setSelectedCommitSha(commit.getSha());
  };

  const selectNextCommit = () => setSelectedCommitIndex((prev) => prev + 1);
  const selectPreviousCommit = () =>
    setSelectedCommitIndex((prev) => Math.max(prev - 1, 0));

  const getFocus = () => {
    // TODO
  };

  const setFocus = (_x) => {
    // TODO
  };

  const advanceFocusFrom = (focus) => {
    // TODO
  };

  const retreatFocusFrom = (focus) => {
    // TODO
  };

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

RecentCommitsController.focus = RecentCommitsView.focus;
