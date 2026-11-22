import { TextEditorElement } from 'atom';
import cx from 'classnames';
import { Show } from 'solid-js';

import Keystroke from '../atom/keystroke';
import Tooltip from '../atom/tooltip';

import Hunk from '../models/patch/hunk';

import { ItemType } from './multi-file-patch-view';

function stopPropagation(e: Event) {
  e.stopPropagation();
}

interface HunkHeaderViewProps {
  refTarget: TextEditorElement | undefined;
  hunk: Hunk;
  isSelected: boolean;
  stagingStatus?: 'unstaged' | 'staged';
  selectionMode: 'hunk' | 'line';
  toggleSelectionLabel?: string;
  discardSelectionLabel?: string;

  toggleSelection?(event: MouseEvent): unknown;
  discardSelection?(event: MouseEvent): unknown;
  mouseDown(event: MouseEvent, hunk: Hunk): unknown;
  itemType: ItemType;
}

export default function HunkHeaderView(props: HunkHeaderViewProps) {
  let rootClassNames = () =>
    cx('github-HunkHeaderView', {
      'github-HunkHeaderView--isSelected': props.isSelected,
      'github-HunkHeaderView--isHunkMode': props.selectionMode === 'hunk'
    });

  const isCommitOrIssueishDetailItem = () => {
    return ['CommitDetailItem', 'IssueishDetailItem'].includes(props.itemType);
  };

  const didMouseDown = (event: MouseEvent) =>
    props.mouseDown(event, props.hunk);

  let refDiscardButton: HTMLButtonElement | undefined;

  return (
    <div class={rootClassNames()} onMouseDown={didMouseDown}>
      <span class="github-HunkHeaderView-title">
        {props.hunk.getHeader().trim()} {props.hunk.getSectionHeading().trim()}
      </span>
      <Show when={!isCommitOrIssueishDetailItem()}>
        <button
          class="github-HunkHeaderView-stageButton"
          onClick={(e) => props.toggleSelection?.(e)}
          onMouseDown={stopPropagation}
        >
          <Keystroke command="core:confirm" target={props.refTarget} />
          {props.toggleSelectionLabel}
        </button>
        <Show when={props.stagingStatus === 'unstaged'}>
          <button
            ref={refDiscardButton}
            class="icon-trashcan github-HunkHeaderView-discardButton"
            onClick={(e) => props.discardSelection?.(e)}
            onMouseDown={stopPropagation}
          />
          <Tooltip
            target={refDiscardButton}
            title={props.discardSelectionLabel}
          />
        </Show>
      </Show>
    </div>
  );
}
