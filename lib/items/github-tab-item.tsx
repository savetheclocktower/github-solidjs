import { CommandRegistry, Disposable, Workspace } from 'atom';

import GithubLoginModel from '../models/github-login-model';
import Repository from '../models/repository';
import { DidChangeContextEvent } from '../models/workdir-context-pool';

import GithubTabContainer from '../containers/github-tab-container';

export interface GithubTabItemViewProps {
  repository: Repository;
  loginModel: GithubLoginModel;
  currentWorkDir: string;
  contextLocked: boolean;
  setContextLock: (
    workDir: string,
    lock: boolean | null | undefined
  ) => Promise<void>;

  // Atom environment
  commands: CommandRegistry;
  workspace: Workspace;

  // Actions
  changeWorkingDirectory(workDir: string): Promise<void>;
  onDidChangeWorkDirs(
    callback: (event: DidChangeContextEvent) => unknown
  ): Disposable;
  getCurrentWorkDirs(): Iterable<string>;
  openCreateDialog(): unknown;
  openPublishDialog(repository: Repository): void;
  openCloneDialog(): unknown;
  openGitTab(): unknown;
}

function GithubTabItemView(props: GithubTabItemViewProps) {
  return <GithubTabContainer {...props} />;
}

const GithubTabItem = {
  URI_PATTERN: 'atomx-github-solidjs://dock-item/github',
  buildURI() {
    return this.URI_PATTERN;
  },

  OVERRIDES: {
    getIconName() {
      return 'octoface';
    },

    getDefaultLocation() {
      return 'right';
    },

    getTitle() {
      return 'GitHub';
    },

    getPreferredWidth() {
      return 400;
    }
  },

  View: GithubTabItemView
};

export default GithubTabItem;
