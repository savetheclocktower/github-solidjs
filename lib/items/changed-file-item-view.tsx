import {
  CommandRegistry,
  Config,
  KeymapManager,
  TextEditor,
  TooltipManager,
  Workspace
} from 'atom';
import { splitProps } from 'solid-js';

import MultiFilePatch from '../models/patch/multi-file-patch';
import Repository from '../models/repository';
import WorkdirContextPool from '../models/workdir-context-pool';

import ChangedFileContainer from '../containers/changed-file-container';

import ChangedFileItem from './changed-file-item';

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

/** The view for a {@link ChangedFileItem}. */
export default function ChangedFileItemView(
  props: ChangedFileItemViewProps & { item: ChangedFileItem }
) {
  const [local, rest] = splitProps(props, ['item']);

  const repository = () =>
    props.workdirContextPool
      .getContext(local.item.workingDirectory)
      .getRepository();

  return (
    <ChangedFileContainer
      {...rest}
      itemType="ChangedFileItem"
      repository={repository()}
      relPath={local.item.relPath}
      workingDirectory={local.item.workingDirectory}
      stagingStatus={local.item.stagingStatus}
      destroy={() => local.item.destroy()}
      refEditor={(editor: TextEditor) => local.item.didEmbedTextEditor(editor)}
      onDidLoadPatch={(patch) => local.item.didLoadPatch(patch)}
    />
  );
}
