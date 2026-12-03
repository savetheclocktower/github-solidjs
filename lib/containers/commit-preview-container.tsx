import { TextEditor } from 'atom';
import { CompositeDisposable, Emitter } from 'atom';
import pProps from 'p-props';
import {
  createEffect,
  createSignal,
  Match,
  onCleanup,
  Ref,
  Switch
} from 'solid-js';

import { BuildFilePatchOptions } from '../models/patch/builder';
import FilePatch from '../models/patch/file-patch';
import MultiFilePatch from '../models/patch/multi-file-patch';
import { RenderStatus } from '../models/patch/patch';
import PatchBuffer from '../models/patch/patch-buffer';
import Repository from '../models/repository';

import CommitPreviewController from '../controllers/commit-preview-controller';

import { useAutoCloseWhenEmpty } from '../hooks/use-auto-close-when-empty';
import { useModelResource, useModelValue } from '../hooks/use-model-value';
import type {
  CommitPreviewItemViewParams,
  CommitPreviewItemViewProps
} from '../items/commit-preview-item-view';
import type { RefCallback } from '../utils/types';
import LoadingView from '../views/loading-view';
import { ItemType } from '../views/multi-file-patch-view';

export type CommitPreviewContainerProps = CommitPreviewItemViewProps &
  CommitPreviewItemViewParams & {
    repository: Repository;
    largeDiffThreshold?: number;
    itemType: ItemType;

    destroy(): unknown;
    /** Closes the item because it has nothing to show. */
    autoClose?(): unknown;
    /** Whether the item was restored from a previous session. */
    wasRestored?: boolean;
    /** Overrides `AUTO_CLOSE_DELAY` (for specs). */
    autoCloseDelay?: number;
    refEditor: RefCallback<TextEditor>;
    refInitialFocus?: Ref<HTMLElement>;
  };

export interface CommitPreviewContainerData {
  multiFilePatch: MultiFilePatch;
}

export default function CommitPreviewContainer(
  props: CommitPreviewContainerProps
) {
  let [renderStatusOverrides, setRenderStatusOverrides] = createSignal<
    Record<string, RenderStatus>
  >({});

  let patchBuffer = new PatchBuffer();
  const emitter = new Emitter();

  const onWillUpdatePatch = (cb: () => unknown) => {
    return emitter.on('will-update-patch', cb);
  };

  const onDidUpdatePatch = (cb: (p: FilePatch) => unknown) => {
    return emitter.on('did-update-patch', cb);
  };

  const repoLoading = useModelValue(
    () => props.repository,
    (repo) => repo.isLoading(),
    (repo, cb) => repo.onDidChangeState(cb)
  );

  const fetchIsEnabled = () => !repoLoading();

  let fetchData = (repo: Repository) => {
    let builderOpts: Partial<BuildFilePatchOptions> = {
      renderStatusOverrides: renderStatusOverrides()
    };

    if (props.largeDiffThreshold !== undefined) {
      builderOpts.largeDiffThreshold = props.largeDiffThreshold;
    }

    const before = () => emitter.emit('will-update-patch');
    const after = (patch: MultiFilePatch) =>
      emitter.emit('did-update-patch', patch);

    return pProps({
      multiFilePatch: repo.getStagedChangesPatch({
        patchBuffer,
        builder: builderOpts,
        before,
        after
      })
    });
  };

  // Waits until the repository has loaded (a null source disables the
  // fetch); refetches on each repository update, as the original's
  // `ObserveModel` did.
  let [data] = useModelResource(
    () => (fetchIsEnabled() ? props.repository : null),
    fetchData
  );

  let currentMultiFilePatch = () => data()?.multiFilePatch;

  useAutoCloseWhenEmpty({
    patch: currentMultiFilePatch,
    wasRestored: () => !!props.wasRestored,
    close: () => (props.autoClose ?? props.destroy)(),
    delay: props.autoCloseDelay
  });

  // Remember each file patch's expand/collapse choice across rebuilds.
  // Re-subscribes whenever the patch is replaced; the cleanup also runs on
  // unmount.
  createEffect(() => {
    let mfp = currentMultiFilePatch();
    if (!mfp) return;
    let sub = new CompositeDisposable();
    for (let fp of mfp.getFilePatches()) {
      let filePath = fp.getPath();
      if (!filePath) continue;
      sub.add(
        fp.onDidChangeRenderStatus(() =>
          setRenderStatusOverrides((prev) => ({
            ...prev,
            [filePath]: fp.getRenderStatus()
          }))
        )
      );
    }
    onCleanup(() => sub.dispose());
  });

  return (
    <Switch fallback={<LoadingView />}>
      <Match when={!!data()}>
        <CommitPreviewController
          stagingStatus="staged"
          onWillUpdatePatch={onWillUpdatePatch}
          onDidUpdatePatch={onDidUpdatePatch}
          {...props}
          {...data()}
          multiFilePatch={data()!.multiFilePatch!}
        />
      </Match>
    </Switch>
  );
}
