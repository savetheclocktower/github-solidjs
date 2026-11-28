import path from 'path';
import { Show } from 'solid-js';

import Button, { ButtonGroup } from '../atom/button';
// import cx from 'classnames';
import Octicon from '../atom/octicon';

import { pluralizeWord, titleize } from '../helpers';

interface FilePatchHeaderViewProps {
  relPath: string;
  newPath?: string;
  stagingStatus: 'unstaged' | 'staged';
  isPartiallyStaged?: boolean;
  hasUndoHistory?: boolean;
  hasMultipleFileSelections?: boolean;

  undoLastDiscard(): unknown;
  diveIntoMirrorPatch(): unknown;
  openFile(event: MouseEvent): unknown;
  toggleFile(event: MouseEvent): unknown;

  itemType: string;

  isCollapsed: boolean;
  triggerExpand(): unknown;
  triggerCollapse(): unknown;
}

interface PathProps {
  filePath: string;
}

function Path(props: PathProps) {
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
          {dirname()}
          {path.sep}
          <span class="github-FilePatchHeaderView-basename">{basename()}</span>
        </span>
      </Show>
    </>
  );
}

interface DisplayPathProps {
  relPath: string;
  newPath?: string;
}
function DisplayPath(props: DisplayPathProps) {
  let hasTwoPaths = () => props.newPath && props.newPath !== props.relPath;
  return (
    <>
      <Show when={hasTwoPaths()}>
        <span>
          <Path filePath={props.relPath} /> <span>→</span>{' '}
          <Path filePath={props.newPath!} />
        </span>
      </Show>
      <Show when={!hasTwoPaths()}>
        <Path filePath={props.relPath} />
      </Show>
    </>
  );
}

export default function FilePatchHeaderView(props: FilePatchHeaderViewProps) {
  const isCommitOrIssueishDetailItem = () => {
    return ['CommitDetailItem', 'IssueishDetailItem'].includes(props.itemType);
  };
  const isChangedFileItem = () => props.itemType === 'ChangedFileItem';

  const hasUnstagedChangedFileItem = () => {
    return (
      props.itemType === 'ChangedFileItem' && props.stagingStatus === 'unstaged'
    );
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
          onClick={togglePatchCollapse}
        >
          <Octicon
            class="github-FilePatchView-collapseButtonIcon"
            icon={props.isCollapsed ? 'chevron-right' : 'chevron-down'}
          />
        </button>
      </Show>
      <span class="github-FilePatchView-title">
        <Show when={isChangedFileItem()}>
          <span>
            {titleize(props.stagingStatus)} Changes for{' '}
            <DisplayPath relPath={props.relPath} newPath={props.newPath} />
          </span>
        </Show>
        <Show when={!isChangedFileItem()}>
          <DisplayPath relPath={props.relPath} newPath={props.newPath} />
        </Show>
      </span>
      {/* BUTTON GROUP */}
      <Show when={!isCommitOrIssueishDetailItem()}>
        <ButtonGroup>
          {/* "Undo Discard" button */}
          <Show when={hasUnstagedChangedFileItem() && props.hasUndoHistory}>
            <Button icon="history" onClick={props.undoLastDiscard}>
              Undo Discard
            </Button>
          </Show>

          {/* "View Staged/Unstaged" button */}
          <Show when={props.isPartiallyStaged}>
            <Button
              icon={
                props.stagingStatus === 'unstaged'
                  ? 'tasklist'
                  : 'list-unordered'
              }
              onClick={props.diveIntoMirrorPatch}
            >
              {props.stagingStatus === 'unstaged'
                ? 'View Staged'
                : 'View Unstaged'}
            </Button>
          </Show>

          {/* "Open File" button */}
          <Button
            class="github-FilePatchHeaderView-jumpToFileButton"
            icon="code"
            on:click={props.openFile}
          >
            {pluralizeWord(
              props.hasMultipleFileSelections ? 0 : 1,
              'Jump To File',
              'Jump To Files'
            )}
          </Button>

          {/* "Toggle File" button */}
          <Button
            icon={props.stagingStatus === 'unstaged' ? 'move-down' : 'move-up'}
            onClick={props.toggleFile}
          >
            {props.stagingStatus === 'unstaged' ? 'Stage File' : 'Unstage File'}
          </Button>
        </ButtonGroup>
      </Show>
    </header>
  );
}
