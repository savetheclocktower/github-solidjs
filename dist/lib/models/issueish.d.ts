import { CheckRun, Commit as GithubCommit, StatusState } from '@octokit/graphql-schema';
import moment from 'moment';
import { URL } from 'url';
export type CommitNode = {
    commit: GithubCommit;
};
export type GithubCommitList = {
    nodes: Array<CommitNode>;
};
type IssueishConstructorData = {
    number: number;
    title: string;
    url: string;
    author?: {
        login: string;
        avatarUrl?: string;
    } | null;
    createdAt: string;
    repository: {
        id: string;
    };
};
export default class Issueish {
    number: number;
    title: string;
    url: URL;
    authorLogin: string;
    authorAvatarURL: URL;
    createdAt: moment.Moment;
    headRefName?: string;
    headRepositoryID: string;
    latestCommit: GithubCommit | null;
    statusContexts: Array<{
        state: StatusState;
    }>;
    checkRuns: CheckRun[];
    constructor(data: IssueishConstructorData);
    getNumber(): number;
    getTitle(): string;
    getGitHubURL(): string;
    getAuthorLogin(): string;
    getAuthorAvatarURL(size?: number): string;
    getCreatedAt(): moment.Moment;
    getHeadRefName(): string | undefined;
    getHeadRepositoryID(): string;
    getLatestCommit(): GithubCommit | null;
    setCheckRunsBySuite(runsBySuite: Map<string, CheckRun[]>): void;
    setCheckRuns(checkRuns: CheckRun[]): void;
    addCheckRuns(checkRunListFragment: CheckRun[]): void;
    getStatusCounts(): Record<string, number>;
}
export {};
