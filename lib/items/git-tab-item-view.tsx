import { Disposable } from 'atom';
import { createEffect, splitProps, untrack } from 'solid-js';

import ResolutionProgress from '../models/conflicts/resolution-progress';
import GitHubLoginModel from '../models/github-login-model';
import Repository from '../models/repository';
import RepositoryState from '../models/repository-states/state';
import { DidChangeContextEvent } from '../models/workdir-context-pool';

import { RootControllerProps } from '../controllers/root-controller';

import GitTabContainer from '../containers/git-tab-container';

import { FocusableGroupContext } from '../focusable-group';

import GitTabItem from './git-tab-item';
import GitTabItemContext from './git-tab-item-context';

export interface GitTabItemViewProps {
  // workspace: Workspace;
  // commands: CommandRegistry;
  // notifications: NotificationManager;
  // tooltips: TooltipManager;
  // grammars: GrammarRegistry;
  // project: Project;
  // confirm: typeof atom.confirm;
  // config: Config;

  repository: Repository;
  repositoryState: RepositoryState;
  loginModel: GitHubLoginModel;
  contextLocked: boolean;
  resolutionProgress: ResolutionProgress;
  changeWorkingDirectory: RootControllerProps['changeWorkingDirectory'];
  setContextLock: RootControllerProps['setContextLock'];
  openInitializeDialog: (dirPath: string | undefined) => Promise<void>;
  ensureGitTab: () => Promise<boolean>;
  openFiles: (
    filePaths: string[],
    repository?: Repository
  ) => Promise<object[]>;
  discardWorkDirChangesForPaths: (filePaths: string[]) => Promise<void>;
  undoLastDiscard: (
    partialDiscardFilePath?: string | null,
    repository?: Repository
  ) => Promise<void>;
  refreshResolutionProgress: (fullPath: string) => Promise<void>;
  currentWorkDir: RootControllerProps['currentWorkDir'];
  getCurrentWorkDirs: () => Iterable<string> | Promise<Iterable<string>>;
  onDidChangeWorkDirs: (
    callback: (event: DidChangeContextEvent) => unknown
  ) => Disposable;
}

/** The view for a {@link GitTabItem}. */
export default function GitTabItemView(
  props: GitTabItemViewProps & { item: GitTabItem }
) {
  const [local, rest] = splitProps(props, ['item']);
  // `item` won't change; the view gets replaced altogether rather than reused.
  //
  // NOTE: If this behavior changes, we need to adapt; check `PaneItemHost`
  // and its `<For>` loop.
  const item = untrack(() => local.item);

  createEffect(() =>
    item.setWorkingDirectory(props.repository.getWorkingDirectoryPath())
  );

  return (
    <GitTabItemContext.Provider value={item}>
      <FocusableGroupContext.Provider value={item.focusGroup}>
        <GitTabContainer {...rest} />
      </FocusableGroupContext.Provider>
    </GitTabItemContext.Provider>
  );
}
