import { Disposable } from 'atom';
import { Show } from 'solid-js';

import MultiFilePatch from '../models/patch/multi-file-patch';

import {
  ChangedFileContainerData,
  ChangedFileContainerProps
} from '../containers/changed-file-container';

import MultiFilePatchController from './multi-file-patch-controller';

export type ChangedFileControllerProps = Exclude<
  ChangedFileContainerProps,
  'largeDiffThreshold'
> &
  Partial<ChangedFileContainerData> & {
    onWillUpdatePatch(callback: () => unknown): Disposable;
    onDidUpdatePatch(callback: (patch: MultiFilePatch) => unknown): Disposable;
  };

export default function ChangedFileController(
  props: ChangedFileControllerProps
) {
  const surface = () => {
    if (!props.stagingStatus) return;
    props.surfaceFileAtPath(props.relPath, props.stagingStatus);
  };

  return (
    // Wait until the patch exists so that we don't have to pass the optional
    // nature of `multiFilePatch` any further down the line.
    <Show when={props.multiFilePatch}>
      <MultiFilePatchController
        surface={surface}
        {...props}
        multiFilePatch={props.multiFilePatch!}
      />
    </Show>
  );
}
