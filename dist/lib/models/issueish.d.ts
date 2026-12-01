import moment from 'moment';
import { URL } from 'url';
import type { ISSUEISH_LIST_CONTROLLER_RESULTS } from '../controllers/issueish-list-controller';
import type { GraphQLEnum, ResultOf } from '../graphql/index';
import { buildStatusFromCheckResult } from './build-status';
type StatusState = GraphQLEnum<'StatusState'>;
type IssueishConstructorData = ResultOf<typeof ISSUEISH_LIST_CONTROLLER_RESULTS>;
type LatestCommit = NonNullable<NonNullable<NonNullable<IssueishConstructorData['commits']['nodes']>[number]>['commit']>;
/** Whatever `buildStatusFromCheckResult` can summarize. */
type CheckRun = Parameters<typeof buildStatusFromCheckResult>[0];
export default class Issueish {
    number: number;
    title: string;
    url: URL;
    authorLogin: string;
    authorAvatarURL: URL;
    createdAt: moment.Moment;
    headRefName?: string;
    headRepositoryID: string;
    latestCommit: LatestCommit | null;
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
    getLatestCommit(): {
        status: {
            contexts: {
                id: string;
                state: "PENDING" | "ERROR" | "EXPECTED" | "FAILURE" | "SUCCESS";
            }[];
        } | null;
        __typename: "Commit";
        id: string;
        checkSuites: {
            pageInfo: {
                hasNextPage: boolean;
                endCursor: string | null;
            };
            edges: ({
                cursor: string;
                node: {
                    id: string;
                    status: "PENDING" | "COMPLETED" | "IN_PROGRESS" | "QUEUED" | "REQUESTED" | "WAITING";
                    conclusion: "FAILURE" | "SUCCESS" | "ACTION_REQUIRED" | "CANCELLED" | "NEUTRAL" | "SKIPPED" | "STALE" | "STARTUP_FAILURE" | "TIMED_OUT" | null;
                    app: {
                        name: string;
                    } | null;
                    __typename: "CheckSuite";
                    checkRuns: {
                        pageInfo: {
                            hasNextPage: boolean;
                            endCursor: string | null;
                        };
                        edges: ({
                            cursor: string;
                            node: {
                                id: string;
                                status: "PENDING" | "COMPLETED" | "IN_PROGRESS" | "QUEUED" | "REQUESTED" | "WAITING";
                                conclusion: "FAILURE" | "SUCCESS" | "ACTION_REQUIRED" | "CANCELLED" | "NEUTRAL" | "SKIPPED" | "STALE" | "STARTUP_FAILURE" | "TIMED_OUT" | null;
                                name: string;
                                title: string | null;
                                summary: string | null;
                                permalink: string;
                                detailsUrl: string | null;
                            } | null;
                        } | null)[] | null;
                    } | null;
                } | null;
            } | null)[] | null;
        } | null;
    } | null;
    setCheckRunsBySuite(runsBySuite: Map<string, CheckRun[]>): void;
    setCheckRuns(checkRuns: CheckRun[]): void;
    addCheckRuns(checkRunListFragment: CheckRun[]): void;
    getStatusCounts(): Record<string, number>;
}
export {};
