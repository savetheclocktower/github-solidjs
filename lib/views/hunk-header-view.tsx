import { Ref, Show } from 'solid-js';
import cx from 'classnames';

import Tooltip from '../atom/tooltip';
import Keystroke from '../atom/keystroke';
import CommitDetailItem from '../items/commit-detail-item';
import IssueishDetailItem from '../items/issueish-detail-item';
import Hunk from '../models/patch/hunk';
import { KeymapManager, TextEditor, TooltipManager } from 'atom';
import { ItemType } from './multi-file-patch-view';

function stopPropagation(e) {
  e.stopPropagation();
}

// refTarget: RefHolderPropType.isRequired,
// hunk: PropTypes.object.isRequired,
// isSelected: PropTypes.bool.isRequired,
// stagingStatus: PropTypes.oneOf(['unstaged', 'staged']),
// selectionMode: PropTypes.oneOf(['hunk', 'line']).isRequired,
// toggleSelectionLabel: PropTypes.string,
// discardSelectionLabel: PropTypes.string,
//
// tooltips: PropTypes.object.isRequired,
// keymaps: PropTypes.object.isRequired,
//
// toggleSelection: PropTypes.func,
// discardSelection: PropTypes.func,
// mouseDown: PropTypes.func.isRequired,
// itemType: ItemTypePropType.isRequired,


interface HunkHeaderViewProps {
  refTarget: Ref<TextEditor>
  hunk: Hunk
  isSelected: boolean
  stagingStatus?: 'unstaged' | 'staged'
  selectionMode: 'hunk' | 'line'
  toggleSelectionLabel?: string
  discardSelectionLabel?: string

  keymaps: KeymapManager
  tooltips: TooltipManager

  toggleSelection?(event: MouseEvent): unknown
  discardSelection?(event: MouseEvent): unknown
  mouseDown(event: MouseEvent): unknown
  itemType: ItemType
}

export default function HunkHeaderView(props) {
  let rootClassNames = cx('github-HunkHeaderView', {
    'github-HunkHeaderView--isSelected': props.isSelected,
    'github-HunkHeaderView--isHunkMode': props.selectionMode === 'hunk'
  });

  console.log('[HunkHeaderView] props:', props, props.refTarget);

  const isCommitOrIssueishDetailItem = () => {
    return [CommitDetailItem, IssueishDetailItem].includes(props.itemType);
  };

  const didMouseDown = (event) => props.mouseDown(event, props.hunk);

  let refDiscardButton;

  return (
    <div class={rootClassNames} onMouseDown={didMouseDown}>
      <span class="github-HunkHeaderView-title">
        {props.hunk.getHeader().trim()} {props.hunk.getSectionHeading().trim()}
      </span>
      <Show when={!isCommitOrIssueishDetailItem()}>
        <button
          class="github-HunkHeaderView-stageButton"
          onClick={props.toggleSelection}
          onMouseDown={stopPropagation}
        >
          <Keystroke keymaps={props.keymaps} command="core:confirm" target={props.refTarget} />
          {props.toggleSelectionLabel}
        </button>
        <Show when={props.stagingStatus === 'unstaged'}>
          <button
            ref={refDiscardButton}
            class="icon-trashcan github-HunkHeaderView-discardButton"
            onClick={props.discardSelection}
            onMouseDown={stopPropagation}
          />
          <Tooltip
            manager={props.tooltips}
            target={refDiscardButton}
            title={props.discardSelectionLabel}
          />
        </Show>
      </Show>
    </div>
  );
}
