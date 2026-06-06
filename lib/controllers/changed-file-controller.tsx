import { Disposable } from 'atom';
import { Show } from 'solid-js';

import MultiFilePatch from '../models/patch/multi-file-patch';

import {
  ChangedFileContainerData,
  ChangedFileContainerProps
} from '../containers/changed-file-container';

import MultiFilePatchController from './multi-file-patch-controller';

// repository: PropTypes.object.isRequired,
// stagingStatus: PropTypes.oneOf(['staged', 'unstaged']),
// relPath: PropTypes.string.isRequired,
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
  console.log('[ChangedFileController] props:', props);

  const surface = () => {
    props.surfaceFileAtPath(props.relPath, props.stagingStatus!);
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
