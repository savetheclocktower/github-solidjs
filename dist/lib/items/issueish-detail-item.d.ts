import { CommandRegistry, Config, KeymapManager, TooltipManager, Workspace } from 'atom';
import GithubLoginModel from '../models/github-login-model';
import WorkdirContextPool from '../models/workdir-context-pool';
export type OpenFilesTabEvent = {
    changedFilePath: string;
    changedFilePosition: number;
};
export declare enum SubTab {
    OVERVIEW = 0,
    BUILD_STATUS = 1,
    COMMITS = 2,
    FILES = 3
}
export interface IssueishDetailItemViewProps {
    workdirContextPool: WorkdirContextPool;
    loginModel: GithubLoginModel;
    initSelectedTab?: SubTab;
    commands: CommandRegistry;
    config: Config;
    keymaps: KeymapManager;
    tooltips: TooltipManager;
    workspace: Workspace;
}
declare function IssueishDetailItemView(rawProps: IssueishDetailItemViewProps): import("solid-js").JSX.Element;
export default class IssueishDetailItem {
    static URI_PATTERN: string;
    static buildURI({ host, owner, repo, number, workdir }: {
        host: string;
        owner: string;
        repo: string;
        number: number;
        workdir?: string;
    }): string;
    static View: typeof IssueishDetailItemView;
}
export {};
