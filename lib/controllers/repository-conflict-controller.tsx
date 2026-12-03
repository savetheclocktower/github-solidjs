import { CompositeDisposable } from 'event-kit';
import pProps from 'p-props';
import path from 'path';
import {
  createSignal,
  For,
  Match,
  mergeProps,
  onCleanup,
  onMount,
  Switch
} from 'solid-js';

import { useAtom } from '../atom-environment';

import ResolutionProgress from '../models/conflicts/resolution-progress';
import Repository from '../models/repository';

import { EMPTY_FUNCTION } from '../helpers';
import { useModelResource } from '../hooks/use-model-value';
import { configKey } from '../package-config';

import EditorConflictController from './editor-conflict-controller';

interface RepositoryConflictControllerData {
  workingDirectoryPath?: string;
  mergeConflictPaths: string[];
  isRebasing: boolean;
}

const DEFAULT_REPO_DATA = {
  workingDirectoryPath: undefined,
  mergeConflictPaths: [],
  isRebasing: false
} satisfies RepositoryConflictControllerData;

interface RepositoryConflictControllerProps {
  resolutionProgress: ResolutionProgress;
  repository: Repository;

  refreshResolutionProgress(fullPath: string): unknown;
}

export default function RepositoryConflictController(
  rawProps: RepositoryConflictControllerProps
) {
  const { config, workspace } = useAtom();
  let props = mergeProps(
    {
      refreshResolutionProgress: EMPTY_FUNCTION,
      resolutionProgress: new ResolutionProgress()
    },
    rawProps
  );

  const [enabled, setEnabled] = createSignal(false);
  const [openEditors, setOpenEditors] = createSignal(
    workspace.getTextEditors()
  );

  let subs = new CompositeDisposable();

  const fetchData = async (
    repo: Repository
  ): Promise<RepositoryConflictControllerData> => {
    return await pProps({
      workingDirectoryPath: repo.getWorkingDirectoryPath() ?? undefined,
      mergeConflictPaths: repo.getMergeConflicts().then((conflicts) => {
        return conflicts.map((conflict) => conflict.filePath);
      }),
      isRebasing: repo.isRebasing()
    });
  };

  // Refetched whenever the repository updates (e.g. a merge starts).
  let [data] = useModelResource(() => props.repository, fetchData);

  onMount(() => {
    let updateState = () => setOpenEditors(workspace.getTextEditors());

    subs.add(
      workspace.observeTextEditors(updateState),
      workspace.onDidDestroyPaneItem(updateState),
      config.observe(configKey('graphicalConflictResolution'), (value) =>
        setEnabled(!!value)
      )
    );
  });

  onCleanup(() => subs.dispose());

  const getConflictingEditors = (
    repoData: RepositoryConflictControllerData
  ) => {
    if (
      repoData.mergeConflictPaths.length === 0 ||
      openEditors().length === 0 ||
      !enabled()
    ) {
      return [];
    }

    // Use the working directory fetched along with the conflict paths, not
    // the current repository's. When the repository changes, `data()` keeps
    // the previous repository's data until the new fetch finishes, and the
    // new repository may have no working directory at all (e.g., an absent
    // repository). (pulsar-edit/github#42)
    const commonBasePath = repoData.workingDirectoryPath;
    if (!commonBasePath) return [];
    const fullMergeConflictPaths = new Set(
      repoData.mergeConflictPaths.map((relativePath) =>
        path.join(commonBasePath, relativePath)
      )
    );

    return openEditors().filter((editor) => {
      let editorPath = editor.getPath();
      return editorPath && fullMergeConflictPaths.has(editorPath);
    });
  };

  const repoData = () => data() ?? DEFAULT_REPO_DATA;

  const conflictingEditors = () =>
    repoData() ? getConflictingEditors(repoData()) : [];

  return (
    <div>
      <Switch fallback={null}>
        <Match when={!!repoData()}>
          <For each={conflictingEditors()}>
            {(editor) => (
              <EditorConflictController
                resolutionProgress={props.resolutionProgress}
                editor={editor}
                isRebase={repoData().isRebasing}
                refreshResolutionProgress={props.refreshResolutionProgress}
              />
            )}
          </For>
        </Match>
      </Switch>
    </div>
  );
}
