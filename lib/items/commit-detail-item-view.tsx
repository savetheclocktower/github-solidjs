import {
  CommandRegistry,
  Config,
  KeymapManager,
  TextEditor,
  TooltipManager,
  Workspace
} from 'atom';
import { splitProps } from 'solid-js';

import WorkdirContextPool from '../models/workdir-context-pool';

import CommitDetailContainer from '../containers/commit-detail-container';

import CommitDetailItem from './commit-detail-item';

export interface CommitDetailItemViewParams {
  workingDirectory: string;
  sha: string;
}

export interface CommitDetailItemViewProps {
  workdirContextPool: WorkdirContextPool;

  // Atom environment
  config: Config;
  commands: CommandRegistry;
  keymaps: KeymapManager;
  tooltips: TooltipManager;
  workspace: Workspace;

  surfaceCommit(): unknown;
}

/** The view for a {@link CommitDetailItem}. */
export default function CommitDetailItemView(
  props: CommitDetailItemViewProps & { item: CommitDetailItem }
) {
  const [local, rest] = splitProps(props, ['item']);

  const repository = () =>
    props.workdirContextPool
      .getContext(local.item.workingDirectory)
      .getRepository();

  return (
    <CommitDetailContainer
      {...rest}
      itemType="CommitDetailItem"
      repository={repository()}
      workingDirectory={local.item.workingDirectory}
      sha={local.item.sha}
      refEditor={(editor: TextEditor) => local.item.didEmbedTextEditor(editor)}
    />
  );
}
