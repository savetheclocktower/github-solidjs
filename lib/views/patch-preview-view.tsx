import { configKey } from '../package-config';
import { Config } from 'atom';
import { Show, createEffect, createSignal, on } from 'solid-js';

import AtomTextEditor from '../atom/atom-text-editor';
import Decoration from '../atom/decoration';
import Gutter from '../atom/gutter';
import MarkerLayer from '../atom/marker-layer';

import MultiFilePatch from '../models/patch/multi-file-patch';
import PatchBuffer, { LayerName } from '../models/patch/patch-buffer';

import { blankLabel } from '../helpers';

interface PatchPreviewViewProps {
  multiFilePatch: MultiFilePatch;
  fileName: string;
  diffRow: number;
  maxRowCount: number;

  // Atom environment
  config: Config;
}

export default function PatchPreviewView(props: PatchPreviewViewProps) {
  const [previewPatchBuffer, setPreviewPatchBuffer] = createSignal<
    PatchBuffer | undefined
  >();

  createEffect(
    on(
      [
        () => props.multiFilePatch,
        () => props.fileName,
        () => props.diffRow,
        () => props.maxRowCount
      ],
      ([nextPatch, nextFileName, nextDiffRow, nextMaxRowCount]) => {
        let nextPreviewPatchBuffer = nextPatch.getPreviewPatchBuffer(
          nextFileName,
          nextDiffRow,
          nextMaxRowCount
        );
        let winningPreviewPatchBuffer = null;
        let currentPreviewPatchBuffer = previewPatchBuffer();
        if (currentPreviewPatchBuffer != null) {
          currentPreviewPatchBuffer.adopt(nextPreviewPatchBuffer);
          winningPreviewPatchBuffer = currentPreviewPatchBuffer;
        } else {
          winningPreviewPatchBuffer = nextPreviewPatchBuffer;
        }
        // TODO: Does this trigger a state change when the current patch buffer
        // adopts the new one?
        setPreviewPatchBuffer(winningPreviewPatchBuffer);
      }
    )
  );

  const renderLayerDecorations = (layerName: LayerName, className: string) => {
    let patchBuffer = previewPatchBuffer();
    if (!patchBuffer) return;
    const layer = patchBuffer.getLayer(layerName);
    if (layer.getMarkerCount() === 0) {
      return null;
    }

    return (
      <MarkerLayer external={layer}>
        <Decoration type="line" class={className} omitEmptyLastRow={false} />
        <Show when={props.config.get(configKey('showDiffIconGutter'))}>
          <Decoration
            type="line-number"
            gutterName="diff-icons"
            class={className}
            omitEmptyLastRow={false}
          />
        </Show>
      </MarkerLayer>
    );
  };

  return (
    <Show when={previewPatchBuffer()}>
      <AtomTextEditor
        buffer={previewPatchBuffer()!.getBuffer()}
        autoHeight={true}
        autoWidth={false}
        lineNumberGutterVisible={false}
        readOnly={true}
        softWrapped={false}
      >
        <Show when={props.config.get(configKey('showDiffIconGutter'))}>
          <Gutter
            name="diff-icons"
            priority={1}
            type="line-number"
            class="icons"
            labelFn={blankLabel}
          />
        </Show>
        {renderLayerDecorations('addition', 'github-FilePatchView-line--added')}
        {renderLayerDecorations(
          'deletion',
          'github-FilePatchView-line--deleted'
        )}
      </AtomTextEditor>
    </Show>
  );
}
