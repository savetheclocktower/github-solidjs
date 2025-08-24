import {
  CommandRegistry,
  Config,
  GrammarRegistry,
  NotificationManager,
  Project,
  TooltipManager,
  Workspace
} from 'atom';
import { createEffect, useContext } from 'solid-js';

import { PaneItemContext, useOverridePaneItem } from '../atom/pane-item';

import ResolutionProgress from '../models/conflicts/resolution-progress';
import GitHubLoginModel from '../models/github-login-model';
import Repository from '../models/repository';
import RepositoryState from '../models/repository-states/state';
import { DidChangeContextEvent } from '../models/workdir-context-pool';

import { RootControllerProps } from '../controllers/root-controller';

import GitTabContainer from '../containers/git-tab-container';

export interface GitTabItemViewProps {
  workspace: Workspace;
  commands: CommandRegistry;
  notificationManager: NotificationManager;
  tooltips: TooltipManager;
  grammars: GrammarRegistry;
  project: Project;
  confirm: typeof atom.confirm;
  config: Config;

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
  getCurrentWorkDirs: () => string[];
  onDidChangeWorkDirs: (
    callback: (event: DidChangeContextEvent) => unknown
  ) => Disposable;
}

function GitTabItemView(props: GitTabItemViewProps) {
  const paneItemContextValue = useContext(PaneItemContext);
  if (!paneItemContextValue) {
    throw new Error('Must exist beneath a PaneItem component');
  }
  // const { openItem: item } = paneItemContextValue;
  // let [_, rest] = splitProps(props, ['paneItem']);

  // let refStagingView: HTMLElement;
  // let refCommitController: HTMLElement;
  // let refRecentCommitsController: HTMLElement;

  // console.log('GitTabItemView ref:', props.ref, performance.now());

  createEffect(() => {
    console.log('[GitTabItemView] props.repository:', props.repository);
  });

  createEffect(() => {
    console.log(
      '[GitTabItemView] props.repositoryState:',
      props.repositoryState
    );
  });

  const getWorkingDirectory = () => props.repository.getWorkingDirectoryPath();

  useOverridePaneItem({
    ...GitTabPaneItem.OVERRIDES,
    getWorkingDirectory() {
      return getWorkingDirectory();
    }
  });

  createEffect(() => {
    console.error(
      `[GitTabItemView] PROPS.REPOSITORY __ACTUALLY__ CHANGED!`,
      props.repository,
      props.repository.state
    );
  });

  return <GitTabContainer {...props} />;
}

// const GitTabItem = {
//   URI_PATTERN: 'atomx-github-solidjs://dock-item/git',
//   buildURI () {
//     return this.URI_PATTERN;
//   },
//   View: GitTabItemView
// };

// export default GitTabItem;

const GitTabPaneItem = {
  URI_PATTERN: 'atomx-github-solidjs://dock-item/git',

  buildURI() {
    return this.URI_PATTERN;
  },

  OVERRIDES: {
    getTitle() {
      return 'Git';
    },
    getIconName() {
      return 'git-commit';
    },
    getDefaultLocation() {
      return 'right';
    },
    getPreferredWidth() {
      return 400;
    }
  },

  View: GitTabItemView
};

// class _GitTabPaneItem extends OpenItem {
//   static URI_PATTERN = 'atomx-github-solidjs://dock-item/git';
//
//   static buildURI () {
//     return this.URI_PATTERN;
//   }
//
//   static View = GitTabItemView;
//
//   constructor() {
//     super();
//     this.element ??= document.createElement('div');
//     this.element.classList.add('git-tab-item-solidjs');
//   }
//
//   getTitle () {
//     return 'Git';
//   }
//
//   getIconName () {
//     return 'git-commit';
//   }
//
//   getDefaultLocation () {
//     return 'right';
//   }
//
//   getPreferredWidth () {
//     return 400;
//   }
//
//   getWorkingDirectory () {
//     // TODO
//     // return this.props.repository.getWorkingDirectoryPath();
//   }
//
//   // serialize () {
//   //   console.log('Serialize:');
//   //   return {
//   //     deserializer: 'GitDockItem',
//   //     uri: this.getURI()
//   //   };
//   // }
//
//   getURI () {
//     return GitTabPaneItem.URI_PATTERN;
//   }
// }
//
export default GitTabPaneItem;
