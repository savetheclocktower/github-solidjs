import { Workspace } from 'atom';
import GithubLoginModel from '../models/github-login-model';
import Repository from '../models/repository';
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
declare function GithubTabItemView(props: GithubTabItemViewProps): import("solid-js").JSX.Element;
declare const GithubTabItem: {
    URI_PATTERN: string;
    buildURI(): string;
    View: typeof GithubTabItemView;
};
export default GithubTabItem;
