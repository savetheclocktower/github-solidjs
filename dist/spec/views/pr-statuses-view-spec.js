'use strict';

var solid = require('../../solid.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_periodicRefresher = require('../../lib/periodic-refresher.js');
var lib_views_prStatusesView = require('../../lib/views/pr-statuses-view.js');
var spec_githubFakes = require('../github-fakes.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var spec_reviewFakes = require('../review-fakes.js');
require('../../graphql.web.js');
require('../../console.js');
require('../../lib/views/query-error-view.js');
require('../../web.js');
require('../../lib/atom-environment.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('../../helpers.js');
require('atom');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../lib/models/author.js');
require('../../lib/shared/keytar-strategy.js');
require('child_process');
require('../../lib/views/offline-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../index3.js');
require('../../lib/models/build-status.js');
require('../../lib/graphql/index.js');
require('../../lib/hooks/use-pr-checks.js');
require('../../lib/accumulators/accumulator.js');
require('../../lib/queries/keys.js');
require('../../lib/views/check-run-view.js');
require('../../lib/views/github-dotcom-markdown.js');
require('../../lib/atom/commands.js');
require('../../lib/items/issueish-tooltip-item.js');
require('../../lib/containers/issueish-tooltip-container.js');
require('../../lib/items/user-mention-tooltip-item.js');
require('../../lib/views/issueish-link.js');
require('../../lib/items/issueish-detail-item.js');
require('../../lib/views/check-suite-view.js');
require('../../lib/views/pr-status-context-view.js');
require('../../lib/views/status-donut-chart.js');
require('../../lib/views/donut-chart.js');
require('../../lib/solid-setup.js');
require('@electron/remote');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
require('dugite');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/git-worker.js');
require('../../lib/models/command-config.js');
require('crypto');
require('../../lib/models/patch/file.js');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/models/event-logger.js');
require('../../lib/models/repository.js');
require('../../index4.js');
require('../../lib/models/repository-states/absent.js');
require('../../lib/models/repository-states/absent-guess.js');
require('../../lib/models/repository-states/loading.js');
require('../../lib/models/repository-states/loading-guess.js');
require('../../lib/models/repository-states/cloning.js');
require('../../lib/models/repository-states/destroyed.js');
require('../../lib/models/repository-states/empty.js');
require('../../lib/models/repository-states/initializing.js');
require('../../lib/models/repository-states/present.js');
require('../../discard-history.js');
require('../../lib/models/discard-history-stores.js');
require('../../lib/models/workspace-change-observer.js');
require('../../lib/models/repository-states/too-large.js');
require('../../lib/models/repository-states/untrusted-config.js');
require('../../lib/models/repository-states/untrusted.js');
require('../../lib/models/repository-states/untrusted-owner.js');
require('../utils.js');
require('../../index5.js');

const PENDING = 30 * 1000;
const COMPLETED = 3 * 60 * 1000;
describe('PullRequestStatusesView', () => {
  let github;
  let suites;
  let refresher;
  beforeEach(() => {
    jasmine.useRealClock();
    suites = [];
    refresher = undefined;
    let start = lib_periodicRefresher.prototype.start;
    spyOn(lib_periodicRefresher.prototype, 'start').andCallFake(function () {
      refresher = this;
      return start.call(this);
    });
    github = spec_githubFakes.fakeGithub({
      checkSuitesAccumulatorQuery: () => ({
        data: {
          node: {
            __typename: 'Commit',
            id: 'commit0',
            checkSuites: spec_reviewFakes.page(suites.map((s, i) => ({
              __typename: 'CheckSuite',
              id: `suite${i}`,
              status: s.status,
              conclusion: s.conclusion ?? null,
              app: {
                name: `app${i}`
              },
              checkRuns: spec_reviewFakes.page([])
            })))
          }
        }
      }),
      checkRunsAccumulatorQuery: vars => {
        let index = Number(String(vars.id).replace('suite', ''));
        return {
          data: {
            node: {
              __typename: 'CheckSuite',
              id: vars.id,
              checkRuns: spec_reviewFakes.page((suites[index]?.runs ?? []).map((r, j) => ({
                id: `run${index}-${j}`,
                status: r.status,
                conclusion: r.conclusion ?? null,
                name: `run ${index}-${j}`,
                title: null,
                summary: null,
                permalink: '',
                detailsUrl: null
              })))
            }
          }
        };
      },
      // Refetches answer with nothing new; the view keeps its props.
      prStatusesViewRefetchQuery: () => ({
        data: {
          node: null
        }
      })
    });
  });
  let pullRequest = ({
    state = null,
    contexts = []
  } = {}) => ({
    id: 'pr0',
    recentCommits: {
      edges: [{
        node: {
          commit: {
            __typename: 'Commit',
            id: 'commit0',
            status: state === null ? null : {
              state,
              contexts: contexts.map((s, i) => ({
                id: `ctx${i}`,
                state: s,
                context: `context ${i}`,
                description: '',
                targetUrl: null
              }))
            },
            checkSuites: spec_reviewFakes.page([])
          }
        }
      }]
    }
  });
  function build(spec = {}, displayType = 'full') {
    suites = spec.suites ?? [];
    let [pr, setPr] = solid.createSignal(pullRequest(spec));
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_hooks_useGithubClient.GithubClientProvider, {
      token: "good-token",
      get children() {
        return solid.createComponent(lib_views_prStatusesView.default, {
          get pullRequest() {
            return pr();
          },
          displayType: displayType,
          switchToIssueish: async () => {}
        });
      }
    }));
    let find = selector => result.container.querySelector(selector);
    let summary = () => find('.github-PrStatuses-summary')?.textContent;
    return {
      ...result,
      find,
      summary,
      setPr: s => setPr(pullRequest(s))
    };
  }
  /** Waits until every suite's runs have been asked for. */
  let checksLoaded = () => spec_helpers.waitForCondition(() => github.requestsFor('checkRunsAccumulatorQuery').length >= suites.length && github.requestsFor('checkSuitesAccumulatorQuery').length > 0, 'the checks').then(() => new Promise(resolve => setTimeout(resolve, 300)));
  let ok = {
    status: 'COMPLETED',
    conclusion: 'SUCCESS'
  };
  let failed = {
    status: 'COMPLETED',
    conclusion: 'FAILURE'
  };
  let running = {
    status: 'IN_PROGRESS'
  };
  it('renders nothing if the pull request has no status or checks', async () => {
    let {
      container
    } = build({
      state: null
    });
    await checksLoaded();
    spec_helpers.assert.strictEqual(container.textContent, '');
    spec_helpers.assert.isNull(container.querySelector('.github-PrStatuses, .icon'));
  });
  it('logs errors to the console', async () => {
    let consoleError = spyOn(console, 'error');
    github.handlers.checkSuitesAccumulatorQuery = () => ({
      errors: [{
        message: 'oh no'
      }]
    });
    build({
      state: null
    }, 'check');
    await spec_helpers.waitForCondition(() => consoleError.wasCalled, 'the error logged');
    spec_helpers.assert.match(String(consoleError.mostRecentCall.args[0]), /oh no/);
  });
  describe('with displayType: check', () => {
    let icon = find => find('.icon');
    it('renders a commit status result', async () => {
      let expectations = [['PENDING', 'primitive-dot', 'pending'], ['SUCCESS', 'check', 'success'], ['ERROR', 'alert', 'failure'], ['FAILURE', 'x', 'failure']];
      let {
        find,
        setPr
      } = build({
        state: 'PENDING'
      }, 'check');
      await checksLoaded();
      for (let [state, iconName, suffix] of expectations) {
        setPr({
          state
        });
        spec_helpers.assert.isTrue(icon(find).classList.contains(`icon-${iconName}`), state);
        spec_helpers.assert.isTrue(icon(find).classList.contains(`github-PrStatuses--${suffix}`), state);
      }
    });
    it('renders a combined check suite result', async () => {
      let {
        find
      } = build({
        state: null,
        suites: [{
          ...running,
          runs: [running, ok]
        }, {
          ...running,
          runs: [running, ok]
        }]
      }, 'check');
      await checksLoaded();
      await spec_helpers.waitForCondition(() => !!find('.icon'), 'the icon');
      spec_helpers.assert.isTrue(find('.icon').classList.contains('github-PrStatuses--pending'));
    });
    it('reports a failure among check suites', async () => {
      let {
        find
      } = build({
        state: null,
        suites: [{
          ...running,
          runs: [running, ok]
        }, {
          ...failed,
          runs: [failed, ok]
        }]
      }, 'check');
      await checksLoaded();
      await spec_helpers.waitForCondition(() => find('.icon')?.classList.contains('icon-x') ?? false, 'the failure icon');
      spec_helpers.assert.isTrue(find('.icon').classList.contains('github-PrStatuses--failure'));
    });
    it('combines a commit status and check suite results', async () => {
      let {
        find
      } = build({
        state: 'FAILURE',
        suites: [{
          ...running
        }, {
          ...ok
        }]
      }, 'check');
      await checksLoaded();
      spec_helpers.assert.isTrue(find('.icon').classList.contains('icon-x'));
      spec_helpers.assert.isTrue(find('.icon').classList.contains('github-PrStatuses--failure'));
    });
  });
  describe('with displayType: full', () => {
    it('renders a donut chart', async () => {
      let {
        container
      } = build({
        // The rollup status isn't counted.
        state: 'ERROR',
        contexts: ['SUCCESS', 'SUCCESS', 'FAILURE', 'ERROR', 'ERROR', 'PENDING'],
        // Suite-level statuses aren't counted either.
        suites: [{
          ...running,
          runs: [running, ok]
        }, {
          ...failed,
          runs: [failed, ok, ok, {
            status: 'REQUESTED'
          }]
        }]
      });
      await checksLoaded();
      let share = type => Number(container.querySelector(`circle.donut-ring-${type}`)?.getAttribute('stroke-dasharray')?.split(' ')[0] ?? 0);
      // 3 pending, 4 failing and 5 successful, of 12.
      await spec_helpers.waitForCondition(() => Math.round(share('pending') * 12) === 300, 'the chart');
      spec_helpers.assert.strictEqual(Math.round(share('failure') * 12), 400);
      spec_helpers.assert.strictEqual(Math.round(share('success') * 12), 500);
    });
    describe('the summary sentence', () => {
      let sentence = async spec => {
        let {
          summary
        } = build(spec);
        await checksLoaded();
        return summary();
      };
      it('reports when all checks are successes', async () => {
        spec_helpers.assert.strictEqual(await sentence({
          state: 'SUCCESS',
          contexts: ['SUCCESS', 'SUCCESS'],
          suites: [{
            ...ok,
            runs: [ok, ok]
          }, {
            ...ok,
            runs: [ok, ok]
          }]
        }), 'All checks succeeded');
      });
      it('reports when all checks have failed', async () => {
        let timedOut = {
          status: 'COMPLETED',
          conclusion: 'TIMED_OUT'
        };
        let cancelled = {
          status: 'COMPLETED',
          conclusion: 'CANCELLED'
        };
        spec_helpers.assert.strictEqual(await sentence({
          state: 'ERROR',
          contexts: ['FAILURE', 'ERROR'],
          suites: [{
            ...timedOut,
            runs: [timedOut, timedOut]
          }, {
            ...failed,
            runs: [failed, cancelled]
          }]
        }), 'All checks failed');
      });
      let actionRequired = {
        status: 'COMPLETED',
        conclusion: 'ACTION_REQUIRED'
      };
      let cancelled = {
        status: 'COMPLETED',
        conclusion: 'CANCELLED'
      };
      it('reports counts of mixed results, with proper pluralization', async () => {
        spec_helpers.assert.strictEqual(await sentence({
          state: 'ERROR',
          contexts: ['PENDING', 'FAILURE', 'SUCCESS'],
          suites: [{
            ...running,
            runs: [running, ok, ok]
          }, {
            ...failed,
            runs: [failed, cancelled, actionRequired]
          }]
        }), '2 pending, 4 failing, and 3 successful checks');
      });
      it('omits missing "pending" category', async () => {
        spec_helpers.assert.strictEqual(await sentence({
          state: 'PENDING',
          contexts: ['FAILURE', 'SUCCESS'],
          suites: [{
            ...running,
            runs: [ok, ok]
          }, {
            ...failed,
            runs: [failed, cancelled, actionRequired]
          }]
        }), '4 failing and 3 successful checks');
      });
      it('omits missing "failing" category', async () => {
        spec_helpers.assert.strictEqual(await sentence({
          state: 'ERROR',
          contexts: ['PENDING', 'SUCCESS'],
          suites: [{
            ...running,
            runs: [running, ok, ok]
          }, {
            ...ok,
            runs: [ok]
          }]
        }), '2 pending and 4 successful checks');
      });
      it('omits missing "successful" category', async () => {
        spec_helpers.assert.strictEqual(await sentence({
          state: 'ERROR',
          contexts: ['PENDING', 'FAILURE'],
          suites: [{
            ...running,
            runs: [running]
          }, {
            ...failed,
            runs: [failed, cancelled]
          }]
        }), '2 pending and 3 failing checks');
      });
      it('uses a singular noun for a single check', async () => {
        spec_helpers.assert.strictEqual(await sentence({
          state: 'PENDING',
          contexts: ['PENDING']
        }), '1 pending check');
      });
    });
    it('renders a context view for each status context', async () => {
      let {
        container
      } = build({
        state: 'SUCCESS',
        contexts: ['SUCCESS', 'FAILURE', 'PENDING']
      });
      await checksLoaded();
      let names = Array.from(container.querySelectorAll('.github-PrStatuses-list-item-context strong'), el => el.textContent);
      spec_helpers.assert.strictEqual(names.filter(n => n?.startsWith('context')).length, 3);
    });
    it('renders a check suite view for each check suite', async () => {
      let {
        container
      } = build({
        state: null,
        suites: [{
          ...ok
        }, {
          ...failed
        }, {
          ...running
        }]
      });
      await checksLoaded();
      let names = Array.from(container.querySelectorAll('.github-PrStatuses-list-item-context strong'), el => el.textContent);
      spec_helpers.assert.deepEqual(names, ['app0', 'app1', 'app2']);
    });
    describe('the PeriodicRefresher to update status checks', () => {
      it('refetches with the current pull request ID', async () => {
        build({
          state: 'SUCCESS'
        });
        await checksLoaded();
        let suiteFetches = github.requestsFor('checkSuitesAccumulatorQuery').length;
        refresher.refreshNow(true);
        await spec_helpers.waitForCondition(() => github.requestsFor('prStatusesViewRefetchQuery').length > 0, 'the refetch');
        spec_helpers.assert.strictEqual(github.requestsFor('prStatusesViewRefetchQuery')[0].variables.id, 'pr0');
        // The checks are refetched too.
        await spec_helpers.waitForCondition(() => github.requestsFor('checkSuitesAccumulatorQuery').length > suiteFetches, 'the checks refetch');
      });
      it('is configured with a short interval when all checks are pending', async () => {
        build({
          state: 'PENDING'
        });
        await checksLoaded();
        spec_helpers.assert.strictEqual(refresher.options.interval(), PENDING);
      });
      it('is configured with a longer interval once all checks are completed', async () => {
        build({
          state: 'FAILURE'
        });
        await checksLoaded();
        spec_helpers.assert.strictEqual(refresher.options.interval(), COMPLETED);
      });
      it('changes its interval as check suite and run results arrive', async () => {
        build({
          state: 'SUCCESS',
          suites: [{
            ...running
          }, {
            ...ok
          }]
        });
        await checksLoaded();
        spec_helpers.assert.strictEqual(refresher.options.interval(), PENDING);
      });
      it('changes its interval when the component is re-rendered', async () => {
        let {
          setPr
        } = build({
          state: 'PENDING'
        });
        await checksLoaded();
        spec_helpers.assert.strictEqual(refresher.options.interval(), PENDING);
        setPr({
          state: 'SUCCESS',
          contexts: ['SUCCESS', 'SUCCESS']
        });
        spec_helpers.assert.strictEqual(refresher.options.interval(), COMPLETED);
      });
      it('destroys the refresher on unmount', async () => {
        let {
          unmount
        } = build({
          state: 'SUCCESS'
        });
        await checksLoaded();
        let destroy = spyOn(refresher, 'destroy').andCallThrough();
        unmount();
        spec_helpers.assert.isTrue(destroy.wasCalled);
      });
    });
  });
});
