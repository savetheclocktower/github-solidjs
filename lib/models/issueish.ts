import {
  CheckRun,
  Commit as GithubCommit,
  Issue,
  PullRequest,
  StatusState
} from '@octokit/graphql-schema';
import moment from 'moment';
import { URL } from 'url';

import { GithubRepository } from '../containers/remote-container';

import { GHOST_USER } from '../helpers';
import Console from '../utils/console';

import {
  BuildStatus,
  buildStatusFromCheckResult,
  buildStatusFromStatusContext
} from './build-status';

const DEBUG = true;
const CONSOLE = new Console('[Issueish]', { enabled: DEBUG });

// export type GithubCommit = {
//   status: {
//     contexts: Array<{ state: StatusState }>;
//   };
// };

export type CommitNode = {
  commit: GithubCommit;
};

export type GithubCommitList = {
  nodes: Array<CommitNode>;
};

// interface IssueishConstructorOptions {
//   author: { login: string; avatarUrl: string };
//   url: string;
//   number: Issueish['number'];
//   title: Issueish['title'];
//   createdAt: string | Date | number;
//   headRefName: string;
//   repository: GithubRepository;
//   commits: GithubCommitList;
// }

function isIssue(item: any): item is Issue {
  if (item.__typename === 'Issue') return true;
  if (!('commits' in item)) return true;
  return false;
}

function isPullRequest(item: any): item is PullRequest {
  if (item.__typename === 'PullRequest') return true;
  if ('commits' in item) return true;
  return false;
}

type IssueishConstructorData = {
  number: number;
  title: string;
  url: string;
  author?: {
    login: string;
    avatarUrl?: string;
  } | null;
  createdAt: string;
  repository: { id: string };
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

  latestCommit: GithubCommit | null = null;

  statusContexts: Array<{ state: StatusState }> = [];
  checkRuns: CheckRun[] = [];

  constructor(data: IssueishConstructorData) {
    CONSOLE.log(data.number, 'Creating Issueish from data:', data);
    CONSOLE.log(data.number, 'is pull request?', isPullRequest(data));
    CONSOLE.log(
      data.number,
      'has latest commit?',
      isPullRequest(data) && data.commits?.nodes?.[0]?.commit
    );

    const author = data.author || GHOST_USER;

    this.number = data.number;
    this.title = data.title;
    this.url = new URL(data.url);
    this.authorLogin = author.login;
    this.authorAvatarURL = new URL(author.avatarUrl);
    this.createdAt = moment(data.createdAt, moment.ISO_8601);
    this.headRefName = isIssue(data) ? undefined : data.headRefName;
    this.headRepositoryID = data.repository.id;
    this.latestCommit = null;
    this.statusContexts = [];
    this.checkRuns = [];

    if (isPullRequest(data) && (data.commits.nodes?.length ?? 0) > 0) {
      this.latestCommit = data.commits!.nodes![0]!.commit;

      // Find `CheckRun` data, if any.
      if (this.latestCommit) {
        let edges = this.latestCommit.checkSuites?.edges?.filter((e) => !!e);
        if (edges) {
          let checkRuns = edges.reduce<CheckRun[]>((acc, edge) => {
            if (!edge?.node?.checkRuns?.edges) return acc;
            acc.push(
              ...edge.node.checkRuns.edges
                .map((e) => e?.node)
                .filter((e) => !!e)
            );
            return acc;
          }, []);
          if (checkRuns.length > 0) {
            this.setCheckRuns(checkRuns);
          }
        }
      }
    }

    if (this.latestCommit && this.latestCommit.status) {
      this.statusContexts = this.latestCommit.status.contexts;
      CONSOLE.log(this.number, 'set statusContexts to', this.statusContexts);
    }
  }

  getNumber() {
    return this.number;
  }

  getTitle() {
    return this.title;
  }

  getGitHubURL() {
    return this.url.toString();
  }

  getAuthorLogin() {
    return this.authorLogin;
  }

  getAuthorAvatarURL(size: number = 32) {
    const u = new URL(this.authorAvatarURL.toString());
    u.searchParams.set('s', String(size));
    return u.toString();
  }

  getCreatedAt() {
    return this.createdAt;
  }

  getHeadRefName() {
    return this.headRefName;
  }

  getHeadRepositoryID() {
    return this.headRepositoryID;
  }

  getLatestCommit() {
    return this.latestCommit;
  }

  setCheckRunsBySuite(runsBySuite: Map<string, CheckRun[]>) {
    // TODO
    this.checkRuns = [];
    for (const [, runs] of runsBySuite) {
      for (const checkRun of runs) {
        this.checkRuns.push(checkRun);
      }
    }
  }

  setCheckRuns(checkRuns: CheckRun[]) {
    CONSOLE.log(this.number, 'setCheckRuns:', checkRuns);
    this.checkRuns = [...checkRuns];
  }

  addCheckRuns(checkRunListFragment: CheckRun[]) {
    this.checkRuns.push(...checkRunListFragment);
  }

  getStatusCounts() {
    CONSOLE.log(this.number, 'getStatusCounts');
    const buildStatuses = [];
    for (const context of this.statusContexts) {
      buildStatuses.push(buildStatusFromStatusContext(context));
    }
    for (const checkRun of this.checkRuns) {
      buildStatuses.push(buildStatusFromCheckResult(checkRun));
    }

    const counts: Record<BuildStatus['classSuffix'], number> = {
      pending: 0,
      failure: 0,
      neutral: 0,
      success: 0
    };

    for (const { classSuffix } of buildStatuses) {
      counts[classSuffix]++;
    }

    return counts;
  }
}
