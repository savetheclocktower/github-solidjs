import { TextEditor } from 'atom';
import { CompositeDisposable, Disposable, Emitter } from 'atom';
import pProps from 'p-props';
import {
  Match,
  Ref,
  Switch,
  createEffect,
  createResource,
  createSignal
} from 'solid-js';

import { BuildFilePatchOptions } from '../models/patch/builder';
import FilePatch from '../models/patch/file-patch';
import MultiFilePatch from '../models/patch/multi-file-patch';
import { RenderStatus } from '../models/patch/patch';
import PatchBuffer from '../models/patch/patch-buffer';
import Repository from '../models/repository';

import CommitPreviewController from '../controllers/commit-preview-controller';

import type {
  CommitPreviewItemViewParams,
  CommitPreviewItemViewProps
} from '../items/commit-preview-item-view';
import LoadingView from '../views/loading-view';
import { ItemType } from '../views/multi-file-patch-view';

export type CommitPreviewContainerProps = CommitPreviewItemViewProps &
  CommitPreviewItemViewParams & {
    repository: Repository;
    largeDiffThreshold?: number;
    itemType: ItemType;

    destroy(): unknown;
    refEditor: Ref<TextEditor>;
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

  let [fetchIsEnabled, setFetchIsEnabled] = createSignal(false);

  props.repository.onDidChangeState(() => {
    if (!props.repository.isLoading()) {
      setFetchIsEnabled(true);
    }
  });

  let fetchData = () => {
    let repo = props.repository;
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

  let [data] = createResource(fetchIsEnabled, fetchData);

  let currentMultiFilePatch = () => data()?.multiFilePatch;

  let sub = new CompositeDisposable();

  createEffect((prevMultiFilePatch) => {
    if (currentMultiFilePatch() !== prevMultiFilePatch) {
      sub.dispose();
      if (currentMultiFilePatch()) {
        let disposables =
          currentMultiFilePatch()
            ?.getFilePatches()
            .reduce<Disposable[]>((acc, fp) => {
              let filePath = fp.getPath();
              if (!filePath) return acc;
              let disposable = fp.onDidChangeRenderStatus(() => {
                setRenderStatusOverrides((prevRenderStatusOverrides) => {
                  return {
                    ...prevRenderStatusOverrides,
                    [filePath]: fp.getRenderStatus()
                  };
                });
              });
              acc.push(disposable);
              return acc;
            }, []) ?? [];
        sub = new CompositeDisposable(...disposables);
      }
      return currentMultiFilePatch();
    }
    return null;
  }, currentMultiFilePatch());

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
