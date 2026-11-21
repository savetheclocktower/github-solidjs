import { configKey } from '../package-config';
import { CommandRegistry, Config, Workspace } from 'atom';
import { CompositeDisposable } from 'event-kit';
import pProps from 'p-props';
import path from 'path';
import {
  For,
  Match,
  Switch,
  createResource,
  createSignal,
  mergeProps,
  onCleanup,
  onMount
} from 'solid-js';

import ResolutionProgress from '../models/conflicts/resolution-progress';
import Repository from '../models/repository';

import { EMPTY_FUNCTION } from '../helpers';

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
  commands: CommandRegistry;
  config: Config;
  workspace: Workspace;

  resolutionProgress: ResolutionProgress;
  repository: Repository;

  refreshResolutionProgress(fullPath: string): unknown;
}

export default function RepositoryConflictController(
  rawProps: RepositoryConflictControllerProps
) {
  let props = mergeProps(
    {
      refreshResolutionProgress: EMPTY_FUNCTION,
      resolutionProgress: new ResolutionProgress()
    },
    rawProps
  );

  const [key, setKey] = createSignal<number>(0);
  const [openEditors, setOpenEditors] = createSignal(
    props.workspace.getTextEditors()
  );

  let subs = new CompositeDisposable();

  const forceUpdate = () => setKey((prev) => prev + 1);

  const fetchData = async (): Promise<RepositoryConflictControllerData> => {
    let repo = props.repository;
    return await pProps({
      workingDirectoryPath: repo.getWorkingDirectoryPath() ?? undefined,
      mergeConflictPaths: repo.getMergeConflicts().then((conflicts) => {
        return conflicts.map((conflict) => conflict.filePath);
      }),
      isRebasing: repo.isRebasing()
    });
  };

  let [data] = createResource(fetchData);

  onMount(() => {
    let updateState = () => setOpenEditors(props.workspace.getTextEditors());

    subs.add(
      props.workspace.observeTextEditors(updateState),
      props.workspace.onDidDestroyPaneItem(updateState),
      props.config.observe(configKey('graphicalConflictResolution'), () =>
        forceUpdate()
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
      !props.config.get(configKey('graphicalConflictResolution'))
    ) {
      return [];
    }

    const commonBasePath = props.repository.getWorkingDirectoryPath();
    if (!commonBasePath) throw new Error('No workdir');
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
    <div data-key={key()}>
      <Switch fallback={null}>
        <Match when={!!repoData()}>
          <For each={conflictingEditors()}>
            {(editor) => (
              <EditorConflictController
                commands={props.commands}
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
