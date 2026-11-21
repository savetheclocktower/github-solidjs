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

  // Don't destructure `local`; reading its properties lazily keeps them
  // reactive.
  let [local, others] = splitProps(props, [
    'filePatch',
    'selected',
    'registerItemElement'
  ]);

  const [itemRef, setItemRef] = createSignal<HTMLDivElement | null>(null);

  let sub: CompositeDisposable;
  createEffect(() => {
    let element = itemRef();
    if (!element) return;
    sub?.dispose();
    CONSOLE.log('Registering element', element, 'for item', local.filePatch);
    sub = new CompositeDisposable(
      local.registerItemElement(local.filePatch, element)
    );
  });

  onCleanup(() => sub?.dispose());

  const status = () => getClassNameForStatus(local.filePatch.status);

  const rootClassNames = () =>
    cx('github-FilePatchListView-item', `is-${status()}`, {
      'is-selected': local.selected
    });

  const iconClassNames = () =>
    cx(
      'github-FilePatchListView-icon',
      'icon',
      `icon-diff-${status()}`,
      `status-${status()}`
    );

  return (
    <div ref={setItemRef} {...others} class={rootClassNames()}>
      <span class={iconClassNames()} />
      <span class="github-FilePatchListView-path">
        {local.filePatch.filePath}
      </span>
    </div>
  );
}
