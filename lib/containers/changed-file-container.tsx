import { TextEditor } from 'atom';
import { Emitter } from 'event-kit';
import pProps from 'p-props';
import { createEffect, createSignal, Match, on, onCleanup, Switch } from 'solid-js';

import { BuildFilePatchOptions } from '../models/patch/builder';
import MultiFilePatch from '../models/patch/multi-file-patch';
import { RenderStatus } from '../models/patch/patch';
import PatchBuffer from '../models/patch/patch-buffer';
import Repository from '../models/repository';

import ChangedFileController from '../controllers/changed-file-controller';

import { useAutoCloseWhenEmpty } from '../hooks/use-auto-close-when-empty';
import {
  useModelResource,
  useModelSubscription
} from '../hooks/use-model-value';
import type { ChangedFileItemViewProps } from '../items/changed-file-item-view';
import type { RefCallback } from '../utils/types';
import LoadingView from '../views/loading-view';
import { ItemType } from '../views/multi-file-patch-view';

export type ChangedFileContainerProps = ChangedFileItemViewProps & {
  repository: Repository;
  largeDiffThreshold?: number;
  itemType: ItemType;
  destroy(): void;
  /** Closes the item because it has nothing to show. */
  autoClose?(): void;
  /** Whether the item was restored from a previous session. */
  wasRestored?: boolean;
  /** Overrides `AUTO_CLOSE_DELAY` (for specs). */
  autoCloseDelay?: number;
  refEditor?: RefCallback<TextEditor>;
  /** Called whenever a new version of the patch has loaded. */
  onDidLoadPatch?(multiFilePatch: MultiFilePatch): void;
  relPath: string;
  workingDirectory: string;
  stagingStatus: 'staged' | 'unstaged';
};

export type ChangedFileContainerData = {
  multiFilePatch?: MultiFilePatch;
  isPartiallyStaged?: boolean;
  hasUndoHistory?: boolean;
};

export default function ChangedFileContainer(props: ChangedFileContainerProps) {
  const [renderStatusOverride, setRenderStatusOverride] =
    createSignal<RenderStatus | null>(null);

  const patchBuffer = new PatchBuffer();

  const fetchData = async () => {
    let repo = props.repository;
    let staged = props.stagingStatus === 'staged';
    let builderOpts: Partial<BuildFilePatchOptions> = {};
    let override = renderStatusOverride();
    if (override !== null) {
      builderOpts.renderStatusOverrides = { [props.relPath]: override };
    }
    if (props.largeDiffThreshold !== undefined) {
      builderOpts.largeDiffThreshold = props.largeDiffThreshold;
    }

    const before = () => emitter.emit('will-update-patch');
    const after = (patch: MultiFilePatch) =>
      emitter.emit('did-update-patch', patch);
    return await pProps({
      multiFilePatch: repo.getFilePatchForPath(props.relPath, {
        staged,
        patchBuffer: patchBuffer,
        builder: builderOpts as BuildFilePatchOptions,
        before,
        after
      }),
      isPartiallyStaged: repo.isPartiallyStaged(props.relPath),
      hasUndoHistory: repo.hasDiscardHistory(props.relPath)
    });
  };

  const [data] = useModelResource(() => props.repository, fetchData);

  // Tell the item about each patch as it loads (e.g., so that it knows
  // whether it's empty, and can go to a requested diff line).
  createEffect(
    on(
      () => data()?.multiFilePatch,
      (multiFilePatch) => {
        if (multiFilePatch) props.onDidLoadPatch?.(multiFilePatch);
      }
    )
  );

  useAutoCloseWhenEmpty({
    patch: () => data()?.multiFilePatch,
    wasRestored: () => !!props.wasRestored,
    close: () => (props.autoClose ?? props.destroy)(),
    delay: props.autoCloseDelay
  });

  // Keep `renderStatusOverride` in sync with the patch we're rendering, so a
  // rebuilt patch keeps the user's expand/collapse choice. The cleanup runs
  // both when the patch is replaced and when this component unmounts.
  useModelSubscription(
    // Despite this being called a "multi-file" patch, in practice it contains
    // patches for only one file. As the naming of this component implies, we
    // care about the changes within a single file, and the patch has already
    // had other files' changes filtered out of it.
    () => data()?.multiFilePatch?.getFilePatches()[0],
    (filePatch) =>
      filePatch.onDidChangeRenderStatus(() =>
        setRenderStatusOverride(filePatch.getRenderStatus())
      )
  );

  const emitter = new Emitter();
  onCleanup(() => emitter.dispose());

  const onWillUpdatePatch = (cb: () => unknown) => {
    return emitter.on('will-update-patch', cb);
  };

  const onDidUpdatePatch = (cb: (patch: MultiFilePatch) => unknown) => {
    return emitter.on('did-update-patch', cb);
  };

  return (
    <Switch fallback={<LoadingView />}>
      <Match when={!!data()}>
        <ChangedFileController
          onWillUpdatePatch={onWillUpdatePatch}
          onDidUpdatePatch={onDidUpdatePatch}
          {...data()}
          {...props}
        />
      </Match>
    </Switch>
  );
}
