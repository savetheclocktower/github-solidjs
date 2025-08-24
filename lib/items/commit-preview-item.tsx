import {
  CommandRegistry,
  Config,
  KeymapManager,
  TextEditor,
  TooltipManager,
  Workspace
} from 'atom';
import { createEffect, createSignal, useContext } from 'solid-js';

import { PaneItemContext } from '../atom/pane-item';

import MultiFilePatch from '../models/patch/multi-file-patch';
import Repository from '../models/repository';
import WorkdirContextPool from '../models/workdir-context-pool';

import CommitPreviewContainer from '../containers/commit-preview-container';

export interface CommitPreviewItemViewProps {
  workdirContextPool: WorkdirContextPool;

  discardLines(
    multiFilePatch: MultiFilePatch,
    lines: Set<number>,
    repository?: Repository
  ): unknown;
  undoLastDiscard(): unknown;
  surfaceToCommitPreviewButton(): unknown;

  commands: CommandRegistry;
  config: Config;
  keymaps: KeymapManager;
  tooltips: TooltipManager;
  workspace: Workspace;
}

export interface CommitPreviewItemViewParams {
  workingDirectory: string;
}

function CommitPreviewItemView(props: CommitPreviewItemViewProps) {
  // props.setTitle?.('Staged Changes');
  // props.setIconName?.('tasklist');
  // props.setSerializer?.(() => {
  //   return {
  //     deserializer: 'CommitPreviewStub',
  //     uri: CommitPreviewItem.buildURI(props.workingDirectory)
  //   };
  // });

  const paneItemContextValue = useContext(PaneItemContext);
  if (!paneItemContextValue) {
    throw new Error('Must exist beneath a PaneItem component');
  }
  const { params, openItem } = paneItemContextValue;
  let item = openItem.getPaneItem();

  let repository = () =>
    props.workdirContextPool
      .getContext(params.workingDirectory)
      .getRepository();

  if (item) {
    Object.assign(item, {
      getTitle() {
        return 'Staged Changes';
      },

      getIconName() {
        return 'tasklist';
      },

      focus() {
        initialFocus()?.focus();
      },

      observeEmbeddedTextEditor(cb: (editor: TextEditor) => unknown) {
        setEditorCallbacks((prev) => prev.concat([cb]));
      },

      hasTerminatedPendingState: false,

      terminatePendingState() {
        if (!this.hasTerminatedPendingState) {
          this.hasTerminatedPendingState = true;
        }
      },

      getWorkingDirectory() {
        return params.workingDirectory;
      }
    });
  }

  // useOverridePaneItem({
  //   ... CommitPreviewItem.OVERRIDES,
  //
  //   focus () {
  //     initialFocus()?.focus();
  //   },
  //
  //   observeEmbeddedTextEditor(cb) {
  //     setEditorCallbacks(prev => prev.concat([cb]));
  //   },
  //
  //   hasTerminatedPendingState: false,
  //
  //   terminatePendingState () {
  //     if (!this.hasTerminatedPendingState) {
  //       this.hasTerminatedPendingState = true;
  //     }
  //   },
  //
  //   getWorkingDirectory () {
  //     return workingDirectory();
  //   },
  //
  //   // TODO
  //   // serialize () {
  //   //   return {
  //   //     deserializer: 'github-solidjs:CommitPreviewItemView',
  //   //     uri: this.getURI()
  //   //   };
  //   // }
  // });

  let [editor, setEditor] = createSignal<TextEditor | undefined>();
  let [initialFocus, setInitialFocus] = createSignal<HTMLElement | null>(null);
  let [editorCallbacks, setEditorCallbacks] = createSignal<
    Array<(editor: TextEditor) => unknown>
  >([]);

  const destroy = () => item?.destroy();

  createEffect(() => {
    let textEditor = editor();
    // @ts-ignore
    if (!textEditor?.isAlive()) return;
    for (let cb of editorCallbacks()) {
      cb(textEditor);
    }
  });

  return (
    <CommitPreviewContainer
      itemType={'CommitPreviewItem'}
      repository={repository()}
      destroy={destroy}
      refEditor={setEditor}
      refInitialFocus={setInitialFocus}
      {...props}
      {...params}
      workingDirectory={params.workingDirectory}
    />
  );
}

const CommitPreviewItem = {
  URI_PATTERN:
    'atomx-github-solidjs://commit-preview?workdir={workingDirectory}',
  buildURI(workingDirectory: string | null | undefined) {
    return `atomx-github-solidjs://commit-preview?workdir=${encodeURIComponent(
      workingDirectory ?? ''
    )}`;
  },
  OVERRIDES: {
    getTitle() {
      return 'Staged Changes';
    },

    getIconName() {
      return 'tasklist';
    }
  },
  View: CommitPreviewItemView
};

export default CommitPreviewItem;
