import { Disposable } from 'atom';
import cx from 'classnames';
import {
  createEffect,
  createSignal,
  Match,
  onCleanup,
  splitProps,
  Switch
} from 'solid-js';

import { SimpleMergeConflictItem } from '../models/repository-states/state';

import { getClassNameForStatus, pluralize } from '../helpers';

interface MergeConflictListItemViewProps {
  mergeConflict: SimpleMergeConflictItem;
  selected: boolean;
  remainingConflicts?: number;
  registerItemElement(
    item: SimpleMergeConflictItem,
    element: HTMLDivElement
  ): Disposable;

  onDoubleClick(event: MouseEvent): unknown;
  onContextMenu(event: MouseEvent): unknown;
  onMouseDown(event: MouseEvent): unknown;
  onMouseMove(event: MouseEvent): unknown;
}

export default function MergeConflictListItemView(
  props: MergeConflictListItemViewProps
) {
  // Don't destructure `local`; reading its properties lazily keeps them
  // reactive.
  let [local, _unwanted, others] = splitProps(
    props,
    ['mergeConflict', 'selected'],
    ['remainingConflicts', 'registerItemElement']
  );

  const [itemRef, setItemRef] = createSignal<HTMLDivElement | undefined>();

  createEffect(() => {
    let div = itemRef();
    if (!div) return;
    let sub = props.registerItemElement(local.mergeConflict, div);
    onCleanup(() => sub.dispose());
  });

  const fileStatus = () =>
    getClassNameForStatus(local.mergeConflict.status.file);
  const oursStatus = () =>
    getClassNameForStatus(local.mergeConflict.status.ours);
  const theirsStatus = () =>
    getClassNameForStatus(local.mergeConflict.status.theirs);

  const itemClassNames = () =>
    cx('github-MergeConflictListView-item', `is-${fileStatus()}`, {
      'is-selected': local.selected
    });

  const statusClassNames = () =>
    cx(
      'github-FilePatchListView-icon',
      'icon',
      `icon-diff-${fileStatus()}`,
      `status-${fileStatus()}`
    );

  return (
    <div ref={setItemRef} {...others} class={itemClassNames()}>
      <div class="github-FilePatchListView-item github-FilePatchListView-pathItem">
        <span class={statusClassNames()} />
        <span class="github-FilePatchListView-path">
          {local.mergeConflict.filePath}
        </span>
        <span class="github-FilePatchListView ours-theirs-info">
          <span
            class={`github-FilePatchListView-icon icon icon-diff-${oursStatus()}`}
          />
          <span
            class={`github-FilePatchListView-icon icon icon-diff-${theirsStatus()}`}
          />
        </span>
      </div>
      <div class="github-FilePatchListView-item github-FilePatchListView-resolutionItem">
        <Switch
          fallback={
            <span class="github-RemainingConflicts text-subtle">
              calculating
            </span>
          }
        >
          <Match when={props.remainingConflicts === 0}>
            <span class="icon icon-check github-RemainingConflicts text-success">
              ready
            </span>
          </Match>
          <Match when={props.remainingConflicts !== undefined}>
            <span class="github-RemainingConflicts text-warning">
              {pluralize(props.remainingConflicts!, 'conflict', 'conflicts')}{' '}
              remaining
            </span>
          </Match>
        </Switch>
      </div>
    </div>
  );
}
