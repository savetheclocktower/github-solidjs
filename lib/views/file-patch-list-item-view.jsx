import { createEffect, createSignal, mergeProps, onCleanup, splitProps } from 'solid-js';
import cx from 'classnames';
import { CompositeDisposable } from 'event-kit';

import { classNameForStatus, EMPTY_FUNCTION } from '../helpers';

export default function FilePatchListItemView (rawProps) {
  let props = mergeProps({
    registerItemElement: EMPTY_FUNCTION
  }, rawProps);

  let [{ filePatch, selected }, others] = splitProps(
    props,
    ['filePatch', 'selected'],
  );

  const [itemRef, setItemRef] = createSignal(null);

  let sub;
  createEffect(() => {
    if (!itemRef) return;
    sub?.dispose();
    sub = new CompositeDisposable(
      props.registerItemElement(props.mergeConflict, itemRef)
    );
  });

  onCleanup(() => sub?.dispose());

  const status = () => classNameForStatus[filePatch.status];

  let rootClassNames = cx(
    'github-FilePatchListView-item',
    `is-${status()}`,
     { 'is-selected': selected }
  );

  let iconClassNames = cx(
    'github-FilePatchListView-icon',
    'icon',
    `icon-diff-${status}`,
    `status-${status}`
  );

  return (
    <div
      ref={setItemRef}
      {...others}
      class={rootClassNames}
    >
      <span class={iconClassNames} />
      <span class="github-FilePatchListView-path">
        {filePatch.filePath}
      </span>
    </div>
  );

}
