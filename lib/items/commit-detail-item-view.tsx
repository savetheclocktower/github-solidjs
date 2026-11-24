import { TextEditor } from 'atom';
import { splitProps } from 'solid-js';

import WorkdirContextPool from '../models/workdir-context-pool';

import CommitDetailContainer from '../containers/commit-detail-container';

import { useWorkdirRepository } from '../hooks/use-workdir-repository';

import CommitDetailItem from './commit-detail-item';

export interface CommitDetailItemViewParams {
  workingDirectory: string;
  sha: string;
}

export interface CommitDetailItemViewProps {
  workdirContextPool: WorkdirContextPool;
  surfaceCommit(): unknown;
}

/** The view for a {@link CommitDetailItem}. */
export default function CommitDetailItemView(
  props: CommitDetailItemViewProps & { item: CommitDetailItem }
) {
  const [local, rest] = splitProps(props, ['item']);

  const repository = useWorkdirRepository(
    () => props.workdirContextPool,
    () => local.item.workingDirectory
  );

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
