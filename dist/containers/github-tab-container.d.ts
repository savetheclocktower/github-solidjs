import GithubLoginModel from '../models/github-login-model';
import Repository from '../models/repository';
import { Workspace } from 'atom';
interface GithubTabContainerProps {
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
export default function GithubTabContainer(props: GithubTabContainerProps): import("solid-js").JSX.Element;
export {};
