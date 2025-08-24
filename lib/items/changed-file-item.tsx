import {
  CommandRegistry,
  CompositeDisposable,
  Config,
  KeymapManager,
  TextEditor,
  TooltipManager,
  Workspace
} from 'atom';
import * as path from 'path';
import { createEffect, createSignal, on, useContext } from 'solid-js';

import { AbstractPaneItem, OpenItem, PaneItemContext } from '../atom/pane-item';

import MultiFilePatch from '../models/patch/multi-file-patch';
import Repository from '../models/repository';
import WorkdirContextPool from '../models/workdir-context-pool';

import ChangedFileContainer from '../containers/changed-file-container';

export type ChangedFileItem = AbstractPaneItem;

// interface AbstractChangedFileItem {
//   getWorkingDirectory(): string;
// }

export interface ChangedFileItemViewProps {
  workdirContextPool: WorkdirContextPool;
  commands: CommandRegistry;
  config: Config;
  keymaps: KeymapManager;
  tooltips: TooltipManager;
  workspace: Workspace;

  discardLines(
    patch: MultiFilePatch,
    chosenRows: Set<number>,
    repository: Repository
  ): unknown;
  undoLastDiscard(filePath: string, repository: Repository): void;
  surfaceFileAtPath(
    filePath: string,
    stagingStatus: 'staged' | 'unstaged'
  ): void;
}

function ChangedFileItemView(props: ChangedFileItemViewProps) {
  const paneItemContextValue = useContext(PaneItemContext);
  if (paneItemContextValue === undefined) {
    throw new Error('Must have PaneItem component as ancestor');
  }

  const subs = new CompositeDisposable();
  const { openItem, item: _item, params } = paneItemContextValue;

  let [item, setItem] = createSignal<AbstractPaneItem | null>(_item);

  subs.add(
    openItem.onDidChangePaneItem((newItem) => {
      setItem(newItem);
    })
  );

  createEffect(() => {
    let paneItem = item();
    if (!paneItem) return;
    paneItem.setTitle(getTitle());
    paneItem.buildURI = buildURI;
  });

  const relPath = () => path.join(...params.relPath);

  const buildURI = () => {
    return ChangedFileItemObj.buildURI(
      params.relPath,
      params.workingDirectory,
      params.stagingStatus
    );
  };

  const getTitle = () => {
    let adjective = params.stagingStatus === 'staged' ? 'Staged' : 'Unstaged';
    return `${adjective} Changes: ${relPath()}`;
  };

  // @ts-ignore
  // item.setSerializer(() => {
  //   return {
  //     deserializer: 'github-solidjs:FilePatchControlView',
  //     uri: buildURI()
  //   }
  // });

  const repository = () => {
    let context = props.workdirContextPool.getContext(params.workingDirectory);
    return context.getRepository();
  };

  const destroy = () => {
    item()?.destroy();
  };

  const [embeddedEditor, setEmbeddedEditor] = createSignal<TextEditor | null>(
    null
  );

  const refEditor = (editor: TextEditor) => {
    setEmbeddedEditor(editor);
    item()?.didEmbedTextEditor(editor);
  };

  createEffect(
    on(item, (current) => {
      if (embeddedEditor()) {
        current?.didEmbedTextEditor(embeddedEditor());
      }
    })
  );

  return (
    <ChangedFileContainer
      itemType={'ChangedFileItem'}
      repository={repository()}
      destroy={destroy}
      refEditor={refEditor}
      relPath={relPath()}
      workingDirectory={params.workingDirectory}
      stagingStatus={toStagingStatus(params.stagingStatus)}
      {...props}
    />
  );
}

const ChangedFileItemObj = {
  is(item: any): item is ChangedFileItem {
    // TODO: How do we detect whether an arbitrary pane item matches this? We
    // should consider extending a base class instead of building a static
    // object here.
    if (typeof item !== 'object' || item == null) return false;
    return 'isChangedFileItem' in item && item.isChangedFileItem;
  },
  URI_PATTERN:
    'atomx-github-solidjs://file-patch/{relPath...}?workdir={workingDirectory}&stagingStatus={stagingStatus}',
  buildURI(relPath: string, workingDirectory: string, stagingStatus: string) {
    return (
      'atomx-github-solidjs://file-patch/' +
      encodeURIComponent(relPath) +
      `?workdir=${encodeURIComponent(workingDirectory)}` +
      `&stagingStatus=${encodeURIComponent(stagingStatus)}`
    );
  },
  OVERRIDES: (item: OpenItem) => {
    return {
      isChangedFileItem: true,
      isFilePatchItem() {
        return true;
      },
      embeddedEditor: null,
      isDestroyed: false,
      hasTerminatedPendingState: false,
      terminatePendingState() {
        if (!this.hasTerminatedPendingState) {
          this.hasTerminatedPendingState = true;
        }
      },
      onDidTerminatePendingState(callback: () => unknown) {
        return item.emitter.on('did-terminate-pending-state', callback);
      },
      destroy() {
        if (item.isDestroyed) return;
        item.emitter.emit('did-destroy');
        item.isDestroyed = true;
      },
      onDidDestroy(callback: () => unknown) {
        return item.emitter.on('did-destroy', callback);
      },
      didEmbedTextEditor(textEditor: TextEditor) {
        console.log('[!!??!?] in didEmbedTextEditor:', textEditor);
        item.embeddedEditor = textEditor;
        item.emitter.emit('did-change-embedded-text-editor', textEditor);
      },
      observeEmbeddedTextEditor(callback: (editor: TextEditor) => unknown) {
        if (item.embeddedEditor) {
          callback(item.embeddedEditor);
        }
        // @ts-ignore
        return this.emitter.on('did-change-embedded-text-editor', callback);
      },

      setSerializer(serializer: () => Record<string, unknown>) {
        item.serializer = serializer;
      },
      // TODO
      serialize() {
        return item.serializer?.();
      }
    };
  },
  View: ChangedFileItemView
};

function isStagingStatus(str: string): str is 'staged' | 'unstaged' {
  return str === 'staged' || str === 'unstaged';
}

function assertIsStagingStatus(
  str: string
): asserts str is 'staged' | 'unstaged' {
  if (!isStagingStatus(str)) {
    throw new Error(`Expected value of 'staged' or 'unstaged'; got '${str}'`);
  }
}

function toStagingStatus(str: string): 'staged' | 'unstaged' {
  assertIsStagingStatus(str);
  return str;
}

export default ChangedFileItemObj;
