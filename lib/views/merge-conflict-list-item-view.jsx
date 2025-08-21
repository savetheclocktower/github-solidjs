import cx from 'classnames';
import { Match, Switch, createEffect, createSignal, splitProps } from 'solid-js';

import { classNameForStatus, pluralize } from '../helpers';



// mergeConflict: MergeConflictItemPropType.isRequired,
// selected: PropTypes.bool.isRequired,
// remainingConflicts: PropTypes.number,
// registerItemElement: PropTypes.func.isRequired
export default function MergeConflictListItemView (props) {
  let [{ mergeConflict, selected }, _unwanted, others] = splitProps(
    props,
    ['mergeConflict', 'selected'],
    ['remainingConflicts', 'registerItemElement']
  );

  const [itemRef, setItemRef] = createSignal(null);

  createEffect(() => {
    if (!itemRef) return;
    props.registerItemElement(props.mergeConflict, itemRef);
  });

  const fileStatus = () => classNameForStatus[mergeConflict.status.file];
  const oursStatus = () => classNameForStatus[mergeConflict.status.ours];
  const theirsStatus = () => classNameForStatus[mergeConflict.status.theirs];

  let itemClassNames = cx(
    'github-MergeConflictListView-item',
    `is-${fileStatus()}`,
    { 'is-selected': selected }
  );

  let statusClassNames = cx(
    'github-FilePatchListView-icon',
    'icon',
    `icon-diff-${fileStatus()}`,
    `status-${fileStatus()}`
  );

  return (
    <div
      ref={setItemRef}
      {...others}
      class={itemClassNames}
    >
      <div class="github-FilePatchListView-item github-FilePatchListView-pathItem">
        <span class={statusClassNames} />
        <span class="github-FilePatchListView-path">
          {mergeConflict.filePath}
        </span>
        <span class="github-FilePatchListView ours-theirs-info">
          <span class={`github-FilePatchListView-icon icon icon-diff-${oursStatus()}`} />
          <span class={`github-FilePatchListView-icon icon icon-diff-${theirsStatus()}`} />
        </span>
      </div>
      <div class="github-FilePatchListView-item github-FilePatchListView-resolutionItem">
        <Switch fallback={
          <span class="github-RemainingConflicts text-subtle">calculating</span>
        }>
          <Match when={props.remainingConflicts === 0}>
            <span class="icon icon-check github-RemainingConflicts text-success">
              ready
            </span>
          </Match>
          <Match when={props.remainingConflicts !== undefined}>
            <span class="github-RemainingConflicts text-warning">
              {pluralize(props.remainingConflicts, 'conflict', 'conflicts')} remaining
            </span>
          </Match>
        </Switch>
      </div>
    </div>
  );
}
