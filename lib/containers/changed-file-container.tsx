import { TextEditor } from 'atom';
import { CompositeDisposable, Emitter } from 'event-kit';
import pProps from 'p-props';
import {
  createEffect,
  createSignal,
  Match,
  on,
  onCleanup,
  Switch
} from 'solid-js';

import ModelObserver from '../models/model-observer';
import { BuildFilePatchOptions } from '../models/patch/builder';
import MultiFilePatch from '../models/patch/multi-file-patch';
import { RenderStatus } from '../models/patch/patch';
import PatchBuffer from '../models/patch/patch-buffer';
import Repository from '../models/repository';

import ChangedFileController from '../controllers/changed-file-controller';

import type { ChangedFileItemViewProps } from '../items/changed-file-item-view';
import type { RefCallback } from '../utils/types';
import LoadingView from '../views/loading-view';
import { ItemType } from '../views/multi-file-patch-view';

// repository: PropTypes.object.isRequired,
// stagingStatus: PropTypes.oneOf(['staged', 'unstaged']),
// relPath: PropTypes.string.isRequired,
// largeDiffThreshold: PropTypes.number,
//
// workspace: PropTypes.object.isRequired,
// commands: PropTypes.object.isRequired,
// keymaps: PropTypes.object.isRequired,
// tooltips: PropTypes.object.isRequired,
// config: PropTypes.object.isRequired,
//
// destroy: PropTypes.func.isRequired,
// undoLastDiscard: PropTypes.func.isRequired,
// surfaceFileAtPath: PropTypes.func.isRequired,

export type ChangedFileContainerProps = ChangedFileItemViewProps & {
  repository: Repository;
  largeDiffThreshold?: number;
  itemType: ItemType;
  destroy(): void;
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
  const [data, setData] = createSignal<ChangedFileContainerData | null>(null);

  let sub = new CompositeDisposable();
  const patchBuffer = new PatchBuffer();

  console.log('[ChangedFileContainer] props:', props);

  createEffect(
    on(
      // When the data changes…
      () => data(),
      (current, prev) => {
        // …keep this component's `renderStatusOverride` synchronized with the
        // `FilePatch` we're rendering.
        if (current?.multiFilePatch !== prev?.multiFilePatch) {
          sub?.dispose();
          if (current?.multiFilePatch) {
            let disposables = current.multiFilePatch
              .getFilePatches()
              .map((fp) => {
                return fp.onDidChangeRenderStatus(() =>
                  setRenderStatusOverride(fp.getRenderStatus())
                );
              });
            sub = new CompositeDisposable(...disposables);
          }
        }
      }
    )
  );

  const emitter = new Emitter();
  onCleanup(() => emitter.dispose());

  const fetchData = async () => {
    console.log('[ChangedFileContainer] fetchData:', props.repository);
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

  const didUpdate = () => {
    let newData = observer.getActiveModelData();
    console.log('[ChangedFileContainer] didUpdate:', newData);
    setData(newData);
    if (newData?.multiFilePatch) {
      props.onDidLoadPatch?.(newData.multiFilePatch);
    }
  };

  // Update the `ModelObserver` when the model changes.
  const observer = new ModelObserver({ fetchData, didUpdate });
  observer.setActiveModel(props.repository);

  createEffect(() => {
    console.log('setActiveModel:', props.repository);
    observer.setActiveModel(props.repository);
  });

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
