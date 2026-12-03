import { TextEditor } from 'atom';
import { splitProps } from 'solid-js';

import MultiFilePatch from '../models/patch/multi-file-patch';
import Repository from '../models/repository';
import WorkdirContextPool from '../models/workdir-context-pool';

import ChangedFileContainer from '../containers/changed-file-container';

import { useWorkdirRepository } from '../hooks/use-workdir-repository';

import ChangedFileItem from './changed-file-item';

export interface ChangedFileItemViewProps {
  workdirContextPool: WorkdirContextPool;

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

  const repository = useWorkdirRepository(
    () => props.workdirContextPool,
    () => local.item.workingDirectory
  );

  return (
    <ChangedFileContainer
      {...rest}
      itemType="ChangedFileItem"
      repository={repository()}
      relPath={local.item.relPath}
      workingDirectory={local.item.workingDirectory}
      stagingStatus={local.item.stagingStatus}
      destroy={() => local.item.destroy()}
      autoClose={() => local.item.autoClose()}
      wasRestored={local.item.wasRestored}
      refEditor={(editor: TextEditor) => local.item.didEmbedTextEditor(editor)}
      onDidLoadPatch={(patch) => local.item.didLoadPatch(patch)}
    />
  );
}
