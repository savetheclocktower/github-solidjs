import { createEffect, createSignal } from 'solid-js';
import { Emitter } from 'event-kit';

import CommitPreviewContainer from '../containers/commit-preview-container';

// workdirContextPool: WorkdirContextPoolPropType.isRequired,
// workingDirectory: PropTypes.string.isRequired,
//
// discardLines: PropTypes.func.isRequired,
// undoLastDiscard: PropTypes.func.isRequired,
// surfaceToCommitPreviewButton: PropTypes.func.isRequired,
function CommitPreviewItemView(props) {
  let repository = () => props.workdirContextPool
    .getContext(props.workingDirectory).getRepository();

  // props.setTitle?.('Staged Changes');
  // props.setIconName?.('tasklist');
  // props.setSerializer?.(() => {
  //   return {
  //     deserializer: 'CommitPreviewStub',
  //     uri: CommitPreviewItem.buildURI(props.workingDirectory)
  //   };
  // });


  let [editor, setEditor] = createSignal(null);
  let [initialFocus, setInitialFocus] = createSignal(null);
  let [editorCallbacks, setEditorCallbacks] = createSignal([]);

  const destroy = () => props.paneItem.destroy();

  Object.assign(props.paneItem, {
    getTitle() {
      return 'Staged Changes';
    },

    getIconName() {
      return 'tasklist'
    },

    focus () {
      initialFocus()?.focus();
    },

    observeEmbeddedTextEditor(cb) {
      setEditorCallbacks(prev => prev.concat([cb]));
    },

    hasTerminatedPendingState: false,

    terminatePendingState () {
      if (!this.hasTerminatedPendingState) {
        this.hasTerminatedPendingState = true;
      }
    },

    getWorkingDirectory () {
      return props.workingDirectory;
    }
  });

  createEffect(() => {
    if (!editor().isAlive()) return;
    for (let cb of editorCallbacks()) {
      cb(editor());
    }
  });

  return (
    <CommitPreviewContainer
      itemType={CommitPreviewItem}
      repository={repository()}
      destroy={destroy}
      refEditor={setEditor}
      refInitialFocus={setInitialFocus}
      {...props}
    />
  );
}

const CommitPreviewItem = {
  URI_PATTERN: 'atomx-github-solidjs://commit-preview?workdir={workingDirectory}',
  buildURI(workingDirectory) {
    return `atomx-github-solidjs://commit-preview?workdir=${encodeURIComponent(workingDirectory)}`;
  },
  View: CommitPreviewItemView
};

export default CommitPreviewItem;
