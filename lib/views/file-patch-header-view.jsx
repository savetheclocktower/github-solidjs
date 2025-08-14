import { Show } from 'solid-js';
import path from 'path';

import cx from 'classnames';

import Octicon from '../atom/octicon';
import IssueishDetailItem from '../items/issueish-detail-item';
import ChangedFileItem from '../items/changed-file-item';
import CommitDetailItem from '../items/commit-detail-item';

import { pluralizeWord } from '../helpers';

// relPath: PropTypes.string.isRequired,
// newPath: PropTypes.string,
// stagingStatus: PropTypes.oneOf(['staged', 'unstaged']),
// isPartiallyStaged: PropTypes.bool,
// hasUndoHistory: PropTypes.bool,
// hasMultipleFileSelections: PropTypes.bool.isRequired,
//
// tooltips: PropTypes.object.isRequired,
//
// undoLastDiscard: PropTypes.func.isRequired,
// diveIntoMirrorPatch: PropTypes.func.isRequired,
// openFile: PropTypes.func.isRequired,
// // should probably change 'toggleFile' to 'toggleFileStagingStatus'
// // because the addition of another toggling function makes the old name confusing.
// toggleFile: PropTypes.func.isRequired,
//
// itemType: ItemTypePropType.isRequired,
//
// isCollapsed: PropTypes.bool.isRequired,
// triggerExpand: PropTypes.func.isRequired,
// triggerCollapse: PropTypes.func.isRequired,

function Path(props) {
  let dirname = () => path.dirname(props.filePath);
  let basename = () => path.basename(props.filePath);

  let isDot = () => dirname() === '.';

  return (
    <>
      <Show when={isDot()}>
        <span class="github-FilePatchHeaderView-basename">{basename()}</span>
      </Show>
      <Show when={!isDot()}>
        <span>
          {dirname()}{path.sep}<span class="github-FilePatchHeaderView-basename">{basename()}</span>
        </span>
      </Show>
    </>
  );
}


// newPath, relPath
function DisplayPath(props) {
  let hasTwoPaths = () => props.newPath && props.newPath !== props.relPath;
  return (
    <>
    <Show when={hasTwoPaths()}>
      <span>
        <Path filePath={props.oldPath} />
        <span>→</span>
        <Path filePath={props.newPath} />
      </span>
    </Show>
    <Show when={!hasTwoPaths()}>
      <Path filePath={props.relPath} />
    </Show>
  </>
  )
}

export default function FilePatchHeaderView(props) {
  const isCommitOrIssueishDetailItem = () => {
    return [CommitDetailItem, IssueishDetailItem].includes(props.itemType);
  };
  const isChangedFileItem = () => props.itemType !== ChangedFileItem;

  const hasUnstagedChangedFileItem = () => {
    return props.itemType === ChangedFileItem && props.stagingStatus === 'unstaged';
  };

  const togglePatchCollapse = () => {
    if (props.isCollapsed) {
      props.triggerExpand();
    } else {
      props.triggerCollapse();
    }
  };

  return (
    <header class="github-FilePatchView-header">
      <Show when={!isChangedFileItem()}>
        <button
          class="github-FilePatchView-collapseButton"
          onClick={togglePatchCollapse}>
          <Octicon
            class="github-FilePatchView-collapseButtonIcon"
            icon={props.isCollapsed ? 'chevron-right' : 'chevron-down'}
          />
        </button>
      </Show>
      <span class="github-FilePatchView-title">
        <Show when={isChangedFileItem()}>
          <span>
            {props.stagingStatus[0].toUpperCase()}{status.slice(1)}
            Changes for <DisplayPath relPath={props.relPath} newPath={props.newPath} />
          </span>
        </Show>
      </span>
      {/* BUTTON GROUP */}
      <Show when={!isCommitOrIssueishDetailItem()}>
        <span class="btn-group">
          {/* "Undo Discard" button */}
          <Show when={hasUnstagedChangedFileItem()}>
            <button class="btn icon icon-history" onClick={props.undoLastDiscard}>
              Undo Discard
            </button>
          </Show>

          {/* "View Staged/Unstaged" button */}
          <Show when={props.isPartiallyStaged}>
            <button
              class={cx('btn', 'icon', props.stagingStatus === 'unstaged' ? 'icon-tasklist' : 'icon-list-unordered')}
              onClick={props.diveIntoMirrorPatch}
            >
              {props.stagingStatus === 'unstaged' ? 'View Staged' : 'View Unstaged'}
            </button>
          </Show>

          {/* "Open File" button */}
          <button>
            {pluralizeWord(
              props.hasMultipleFileSelections ? 0 : 1,
              'Jump To File',
              'Jump To Files'
            )}
          </button>

          {/* "Toggle File" button */}
          <button
            class={cx('btn', 'icon', props.stagingStatus === 'unstaged' ? 'icon-move-down' : 'icon-move-up')}
            onClick={props.toggleFile}
          >
            {props.stagingStatus === 'unstaged' ? 'Stage File' : 'Unstage File'}
          </button>
        </span>
      </Show>
    </header>
  );
}
