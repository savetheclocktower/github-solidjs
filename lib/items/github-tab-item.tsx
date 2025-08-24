import { Workspace } from 'atom';

import GithubLoginModel from '../models/github-login-model';
import Repository from '../models/repository';

import GithubTabContainer from '../containers/github-tab-container';

export interface GithubTabItemViewProps {
  refRoot: unknown;
  repository: Repository;
  loginModel: GithubLoginModel;
  workspace: Workspace;

  changeWorkingDirectory(): unknown;
  onDidChangeWorkDirs(): unknown;
  getCurrentWorkDirs(): unknown;
  openCreateDialog(): unknown;
  openPublishDialog(): unknown;
  openCloneDialog(): unknown;
  openGitTab(): unknown;
}

function GithubTabItemView(props: GithubTabItemViewProps) {
  return <GithubTabContainer {...props} />;
}
//
// class GithubTabItem extends BaseTabItem {
//   static URI_PATTERN = 'atomx-github-solidjs://dock-item/github';
//   static buildURI () {
//     return this.URI_PATTERN;
//   }
//
//   render () {
//     return (
//       <GithubTabItemView
//
//       />
//     )
//   }
// }

const GithubTabItem = {
  URI_PATTERN: 'atomx-github-solidjs://dock-item/github',
  buildURI() {
    return this.URI_PATTERN;
  },
  View: GithubTabItemView
};

export default GithubTabItem;
