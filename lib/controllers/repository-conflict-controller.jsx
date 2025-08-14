import {
  For,
  Switch,
  Match,
  createEffect,
  createResource,
  createSignal,
  mergeProps,
  onMount,
  onCleanup,
  splitProps
} from 'solid-js';
import path from 'path';
import yubikiri from 'yubikiri';
import { CompositeDisposable } from 'event-kit';

import { EMPTY_FUNCTION } from '../helpers';

import ObserveModel from '../views/observe-model';
import ResolutionProgress from '../models/conflicts/resolution-progress';
import EditorConflictController from './editor-conflict-controller';

const DEFAULT_REPO_DATA = {
  mergeConflictPaths: [],
  isRebasing: false,
};

export default function RepositoryConflictController (rawProps) {
  let props = mergeProps({
    refreshResolutionProgress: EMPTY_FUNCTION,
    resolutionProgress: new ResolutionProgress()
  }, rawProps);

  const [key, setKey] = createSignal(0);
  const [openEditors, setOpenEditors] = createSignal(props.workspace.getTextEditors());

  let subs = new CompositeDisposable();

  const forceUpdate = () => setKey(prev => prev + 1);

  const fetchData = () => {
    let repo = props.repository;
    return yubikiri({
      workingDirectoryPath: repo.getWorkingDirectoryPath(),
      mergeConflictPaths: repo.getMergeConflicts().then(conflicts => {
        return conflicts.map(conflict => conflict.filePath);
      }),
      isRebasing: repo.isRebasing()
    });
  };

  let [data, { refetch }] = createResource(fetchData);

  onMount(() => {
    let updateState = () => setOpenEditors(props.workspace.getTextEditors());

    subs.add(
      props.workspace.observeTextEditors(updateState),
      props.workspace.onDidDestroyPaneItem(updateState),
      props.config.observe('github.graphicalConflictResolution', () => forceUpdate())
    );
  });

  onCleanup(() => subs.dispose());

  const getConflictingEditors = (repoData) => {
    if (
      repoData.mergeConflictPaths.length === 0 ||
      openEditors().length === 0 ||
      !props.config.get('github.graphicalConflictResolution')
    ) {
      return [];
    }

    const commonBasePath = props.repository.getWorkingDirectoryPath();
    const fullMergeConflictPaths = new Set(
      repoData.mergeConflictPaths.map(
        relativePath => path.join(commonBasePath, relativePath)
      )
    );

    return openEditors().filter(
      editor => fullMergeConflictPaths.has(editor.getPath())
    );
  };

  const repoData = () => data() ?? DEFAULT_REPO_DATA;

  const conflictingEditors = () => repoData() ? getConflictingEditors(repoData()) : [];

  return (
    <div data-key={key()}>
      <Switch fallback={null}>
        <Match when={!!repoData()}>
          <For each={conflictingEditors()}>
            {(editor) => (
              <EditorConflictController
                key={editor.id}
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
  )

}
