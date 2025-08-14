import { createSignal } from 'solid-js';
// import { CompositeDisposable } from 'event-kit';

import CommitDetailItem from '../items/commit-detail-item';
import URIPattern from '../atom/uri-pattern';
import RecentCommitsView from '../views/recent-commits-view';

// commits: PropTypes.arrayOf(PropTypes.object).isRequired,
// isLoading: PropTypes.bool.isRequired,
// undoLastCommit: PropTypes.func.isRequired,
// workspace: PropTypes.object.isRequired,
// repository: PropTypes.object.isRequired,
// commands: PropTypes.object.isRequired,
export default function RecentCommitsController(props) {
  console.log('RecentCommitsController!!!', props);
  const [selectedCommitSha, setSelectedCommitSha] = createSignal('');

  const updateSelectedCommit = () => {
    let activeItem = props.workspace.getActivePaneItem();
    const pattern = new URIPattern(
      decodeURIComponent(
        CommitDetailItem.buildURI(
          props.repository.getWorkingDirectoryPath(),
          '{sha}'
        )
      )
    );

    if (activeItem?.getURI) {
      let match = pattern.matches(activeItem.getURI());
      let { sha } = match.getParams();
      if (match.ok() && sha && sha !== selectedCommitSha()) {
        return setSelectedCommitSha(sha);
      }
    }
  };

  const openCommit = async ({ sha, preserveFocus }) => {
    let workdir = props.repository.getWorkingDirectoryPath();
    let uri = CommitDetailItem.buildURI(workdir, sha);
    let item = await props.workspace.open(uri, { pending: true });
    if (preserveFocus) {
      item.preventFocus?.();
      setFocus(RecentCommitsController.focus.RECENT_COMMIT);
    }
  };

  const selectedCommitIndex = () => {
    return props.commits.findIndex(c => c.getSha() === selectedCommitSha())
  };

  const setSelectedCommitIndex = (newIndex) => {
    let commit = props.commits[newIndex];
    if (!commit) return;
    return setSelectedCommitSha(commit.getSha());
  };

  const selectNextCommit = () => setSelectedCommitIndex(selectedCommitIndex() + 1);
  const selectPreviousCommit = () => setSelectedCommitIndex(Math.max(selectedCommitIndex() - 1, 0));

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

  let refCommitsView;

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
