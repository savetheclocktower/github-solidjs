import cx from 'classnames';
import { CompositeDisposable, Disposable } from 'event-kit';
import {
  createEffect,
  createSignal,
  mergeProps,
  onCleanup,
  splitProps
} from 'solid-js';

import { SimpleFilePatch } from '../models/repository';

import { EMPTY_FUNCTION, getClassNameForStatus } from '../helpers';
import Console from '../utils/console';

interface FilePatchListItemViewProps {
  filePatch: SimpleFilePatch;
  registerItemElement(filePatch: SimpleFilePatch, item: unknown): Disposable;
  selected: boolean;
  onDoubleClick(event: MouseEvent): unknown;
  onContextMenu(event: MouseEvent): unknown;
  onMouseDown(event: MouseEvent): unknown;
  onMouseMove(event: MouseEvent): unknown;
}

const DEBUG = true;
const CONSOLE = new Console('[FilePatchListItemView]', { enabled: DEBUG });

export default function FilePatchListItemView(
  rawProps: FilePatchListItemViewProps
) {
  let props = mergeProps(
    {
      registerItemElement: EMPTY_FUNCTION
    },
    rawProps
  );

  let [{ filePatch, selected }, others] = splitProps(props, [
    'filePatch',
    'selected',
    'registerItemElement'
  ]);

  const [itemRef, setItemRef] = createSignal(null);

  let sub: CompositeDisposable;
  createEffect(() => {
    if (!itemRef) return;
    sub?.dispose();
    CONSOLE.log('Registering element', itemRef(), 'for item', props.filePatch);
    sub = new CompositeDisposable(
      props.registerItemElement(props.filePatch, itemRef())
    );
  });

  onCleanup(() => sub?.dispose());

  const status = () => getClassNameForStatus(filePatch.status);

  let rootClassNames = cx('github-FilePatchListView-item', `is-${status()}`, {
    'is-selected': selected
  });

  let iconClassNames = cx(
    'github-FilePatchListView-icon',
    'icon',
    `icon-diff-${status()}`,
    `status-${status()}`
  );

  return (
    <div ref={setItemRef} {...others} class={rootClassNames}>
      <span class={iconClassNames} />
      <span class="github-FilePatchListView-path">{filePatch.filePath}</span>
    </div>
  );
}
