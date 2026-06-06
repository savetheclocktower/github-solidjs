'use strict';

var moment = require('../../moment.js');
var url = require('url');
var lib_gitPromptServer = require('../../worker-manager.js');
var lib_utils_console = require('../../console.js');
var lib_models_buildStatus = require('./build-status.js');
require('../../_commonjsHelpers.js');
require('atom');
require('electron');
require('../../event-kit.js');
require('path');
require('querystring');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../../solid.js');
require('../atom/pane-item.js');
require('../../web.js');
require('../items/stub-item.js');
require('../atom/uri-pattern.js');
require('../../index2.js');
require('./model-observer.js');
require('./patch/patch-buffer.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-diff');
require('what-the-status');
require('../async-queue.js');
require('net');
require('./author.js');
require('./patch/file.js');
require('./branch.js');
require('./patch/patch.js');
require('./patch/hunk.js');
require('./patch/region.js');
require('./patch/multi-file-patch.js');
require('./operation-states.js');
require('./remote.js');
require('./endpoint.js');
require('./repository-states/cache/keys.js');
require('../atom/octicon.js');
require('../../index4.js');
require('../atom/commands.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../views/loading-view.js');

const DEBUG = true;
const CONSOLE = new lib_utils_console.Console('[Issueish]', {
  enabled: DEBUG
});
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
function isIssue(item) {
  if (item.__typename === 'Issue') return true;
  if (!('commits' in item)) return true;
  return false;
}
function isPullRequest(item) {
  if (item.__typename === 'PullRequest') return true;
  if ('commits' in item) return true;
  return false;
}
class Issueish {
  constructor(data) {
    this.latestCommit = null;
    this.statusContexts = [];
    this.checkRuns = [];
    CONSOLE.log(data.number, 'Creating Issueish from data:', data);
    CONSOLE.log(data.number, 'is pull request?', isPullRequest(data));
    CONSOLE.log(data.number, 'has latest commit?', isPullRequest(data) && data.commits?.nodes?.[0]?.commit);
    const author = data.author || lib_gitPromptServer.GHOST_USER;
    this.number = data.number;
    this.title = data.title;
    this.url = new url.URL(data.url);
    this.authorLogin = author.login;
    this.authorAvatarURL = new url.URL(author.avatarUrl);
    this.createdAt = moment.moment(data.createdAt, moment.moment.ISO_8601);
    this.headRefName = isIssue(data) ? undefined : data.headRefName;
    this.headRepositoryID = data.repository.id;
    this.latestCommit = null;
    this.statusContexts = [];
    this.checkRuns = [];
    if (isPullRequest(data) && (data.commits.nodes?.length ?? 0) > 0) {
      this.latestCommit = data.commits.nodes[0].commit;
      // Find `CheckRun` data, if any.
      if (this.latestCommit) {
        let edges = this.latestCommit.checkSuites?.edges?.filter(e => !!e);
        if (edges) {
          let checkRuns = edges.reduce((acc, edge) => {
            if (!edge?.node?.checkRuns?.edges) return acc;
            acc.push(...edge.node.checkRuns.edges.map(e => e?.node).filter(e => !!e));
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
  getAuthorAvatarURL(size = 32) {
    const u = new url.URL(this.authorAvatarURL.toString());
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
  setCheckRunsBySuite(runsBySuite) {
    // TODO
    this.checkRuns = [];
    for (const [, runs] of runsBySuite) {
      for (const checkRun of runs) {
        this.checkRuns.push(checkRun);
      }
    }
  }
  setCheckRuns(checkRuns) {
    CONSOLE.log(this.number, 'setCheckRuns:', checkRuns);
    this.checkRuns = [...checkRuns];
  }
  addCheckRuns(checkRunListFragment) {
    this.checkRuns.push(...checkRunListFragment);
  }
  getStatusCounts() {
    CONSOLE.log(this.number, 'getStatusCounts');
    const buildStatuses = [];
    for (const context of this.statusContexts) {
      buildStatuses.push(lib_models_buildStatus.buildStatusFromStatusContext(context));
    }
    for (const checkRun of this.checkRuns) {
      buildStatuses.push(lib_models_buildStatus.buildStatusFromCheckResult(checkRun));
    }
    const counts = {
      pending: 0,
      failure: 0,
      neutral: 0,
      success: 0
    };
    for (const {
      classSuffix
    } of buildStatuses) {
      counts[classSuffix]++;
    }
    return counts;
  }
}

module.exports = Issueish;
