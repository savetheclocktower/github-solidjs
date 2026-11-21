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

import CommitPreviewContainer from '../containers/commit-preview-container';

import CommitPreviewItem from './commit-preview-item';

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

/** The view for a {@link CommitPreviewItem}. */
export default function CommitPreviewItemView(
  props: CommitPreviewItemViewProps & { item: CommitPreviewItem }
) {
  const [local, rest] = splitProps(props, ['item']);

  const repository = () =>
    props.workdirContextPool
      .getContext(local.item.workingDirectory)
      .getRepository();

  return (
    <CommitPreviewContainer
      {...rest}
      itemType="CommitPreviewItem"
      repository={repository()}
      workingDirectory={local.item.workingDirectory}
      destroy={() => local.item.destroy()}
      refEditor={(editor: TextEditor) => local.item.didEmbedTextEditor(editor)}
    />
  );
}
