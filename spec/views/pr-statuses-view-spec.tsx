import { createSignal } from 'solid-js';

import { GithubClientProvider } from '../../lib/hooks/use-github-client';
import PeriodicRefresher from '../../lib/periodic-refresher';
import PullRequestStatusesView from '../../lib/views/pr-statuses-view';

import { fakeGithub } from '../github-fakes';
import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';
import { page } from '../review-fakes';

// Port changes: check suites and runs come from the `useCheckSuitesWithRuns`
// hook's queries, which a fake GitHub answers, instead of from the
// accumulator's render prop. The donut chart's counts are read from its
// slices. The refresher is captured when it starts.

type Run = { status: string; conclusion?: string | null };
type Suite = { status: string; conclusion?: string | null; runs?: Run[] };
type Spec = { state?: string | null; contexts?: string[]; suites?: Suite[] };

const PENDING = 30 * 1000;
const COMPLETED = 3 * 60 * 1000;

describe('PullRequestStatusesView', () => {
  let github: ReturnType<typeof fakeGithub>;
  let suites: Suite[];
  let refresher: PeriodicRefresher | undefined;

  beforeEach(() => {
    jasmine.useRealClock();
    suites = [];
    refresher = undefined;
    let start = PeriodicRefresher.prototype.start;
    spyOn(PeriodicRefresher.prototype, 'start').andCallFake(function (this: PeriodicRefresher) {
      refresher = this;
      return start.call(this);
    });
    github = fakeGithub({
      checkSuitesAccumulatorQuery: () => ({
        data: {
          node: {
            __typename: 'Commit',
            id: 'commit0',
            checkSuites: page(
              suites.map((s, i) => ({
                __typename: 'CheckSuite',
                id: `suite${i}`,
                status: s.status,
                conclusion: s.conclusion ?? null,
                app: { name: `app${i}` },
                checkRuns: page([])
              }))
            )
          }
        }
      }),
      checkRunsAccumulatorQuery: (vars) => {
        let index = Number(String(vars.id).replace('suite', ''));
        return {
          data: {
            node: {
              __typename: 'CheckSuite',
              id: vars.id,
              checkRuns: page(
                (suites[index]?.runs ?? []).map((r, j) => ({
                  id: `run${index}-${j}`,
                  status: r.status,
                  conclusion: r.conclusion ?? null,
                  name: `run ${index}-${j}`,
                  title: null,
                  summary: null,
                  permalink: '',
                  detailsUrl: null
                }))
              )
            }
          }
        };
      },
      // Refetches answer with nothing new; the view keeps its props.
      prStatusesViewRefetchQuery: () => ({ data: { node: null } })
    });
  });

  let pullRequest = ({ state = null, contexts = [] }: Spec = {}) => ({
    id: 'pr0',
    recentCommits: {
      edges: [
        {
          node: {
            commit: {
              __typename: 'Commit',
              id: 'commit0',
              status:
                state === null
                  ? null
                  : {
                      state,
                      contexts: contexts.map((s, i) => ({
                        id: `ctx${i}`,
                        state: s,
                        context: `context ${i}`,
                        description: '',
                        targetUrl: null
                      }))
                    },
              checkSuites: page([])
            }
          }
        }
      ]
    }
  });

  function build(spec: Spec = {}, displayType: 'check' | 'full' = 'full') {
    suites = spec.suites ?? [];
    let [pr, setPr] = createSignal(pullRequest(spec));
    let result = renderWithPulsar(() => (
      <GithubClientProvider token="good-token">
        <PullRequestStatusesView pullRequest={pr() as never} displayType={displayType} switchToIssueish={async () => {}} />
      </GithubClientProvider>
    ));
    let find = (selector: string) => result.container.querySelector<HTMLElement>(selector);
    let summary = () => find('.github-PrStatuses-summary')?.textContent;
    return { ...result, find, summary, setPr: (s: Spec) => setPr(pullRequest(s)) };
  }

  /** Waits until every suite's runs have been asked for. */
  let checksLoaded = () =>
    waitForCondition(
      () => github.requestsFor('checkRunsAccumulatorQuery').length >= suites.length && github.requestsFor('checkSuitesAccumulatorQuery').length > 0,
      'the checks'
    ).then(() => new Promise((resolve) => setTimeout(resolve, 300)));

  let ok = { status: 'COMPLETED', conclusion: 'SUCCESS' };
  let failed = { status: 'COMPLETED', conclusion: 'FAILURE' };
  let running = { status: 'IN_PROGRESS' };

  it('renders nothing if the pull request has no status or checks', async () => {
    let { container } = build({ state: null });
    await checksLoaded();
    assert.strictEqual(container.textContent, '');
    assert.isNull(container.querySelector('.github-PrStatuses, .icon'));
  });

  it('logs errors to the console', async () => {
    let consoleError = spyOn(console, 'error');
    github.handlers.checkSuitesAccumulatorQuery = () => ({ errors: [{ message: 'oh no' }] });
    build({ state: null }, 'check');
    await waitForCondition(() => consoleError.wasCalled, 'the error logged');
    assert.match(String(consoleError.mostRecentCall.args[0]), /oh no/);
  });

  describe('with displayType: check', () => {
    let icon = (find: (s: string) => HTMLElement | null) => find('.icon')!;

    it('renders a commit status result', async () => {
      let expectations: Array<[string, string, string]> = [
        ['PENDING', 'primitive-dot', 'pending'],
        ['SUCCESS', 'check', 'success'],
        ['ERROR', 'alert', 'failure'],
        ['FAILURE', 'x', 'failure']
      ];
      let { find, setPr } = build({ state: 'PENDING' }, 'check');
      await checksLoaded();
      for (let [state, iconName, suffix] of expectations) {
        setPr({ state });
        assert.isTrue(icon(find).classList.contains(`icon-${iconName}`), state);
        assert.isTrue(icon(find).classList.contains(`github-PrStatuses--${suffix}`), state);
      }
    });

    it('renders a combined check suite result', async () => {
      let { find } = build({ state: null, suites: [{ ...running, runs: [running, ok] }, { ...running, runs: [running, ok] }] }, 'check');
      await checksLoaded();
      await waitForCondition(() => !!find('.icon'), 'the icon');
      assert.isTrue(find('.icon')!.classList.contains('github-PrStatuses--pending'));
    });

    it('reports a failure among check suites', async () => {
      let { find } = build({ state: null, suites: [{ ...running, runs: [running, ok] }, { ...failed, runs: [failed, ok] }] }, 'check');
      await checksLoaded();
      await waitForCondition(() => find('.icon')?.classList.contains('icon-x') ?? false, 'the failure icon');
      assert.isTrue(find('.icon')!.classList.contains('github-PrStatuses--failure'));
    });

    it('combines a commit status and check suite results', async () => {
      let { find } = build({ state: 'FAILURE', suites: [{ ...running }, { ...ok }] }, 'check');
      await checksLoaded();
      assert.isTrue(find('.icon')!.classList.contains('icon-x'));
      assert.isTrue(find('.icon')!.classList.contains('github-PrStatuses--failure'));
    });
  });

  describe('with displayType: full', () => {
    it('renders a donut chart', async () => {
      let { container } = build({
        // The rollup status isn't counted.
        state: 'ERROR',
        contexts: ['SUCCESS', 'SUCCESS', 'FAILURE', 'ERROR', 'ERROR', 'PENDING'],
        // Suite-level statuses aren't counted either.
        suites: [
          { ...running, runs: [running, ok] },
          { ...failed, runs: [failed, ok, ok, { status: 'REQUESTED' }] }
        ]
      });
      await checksLoaded();
      let share = (type: string) =>
        Number(container.querySelector(`circle.donut-ring-${type}`)?.getAttribute('stroke-dasharray')?.split(' ')[0] ?? 0);
      // 3 pending, 4 failing and 5 successful, of 12.
      await waitForCondition(() => Math.round(share('pending') * 12) === 300, 'the chart');
      assert.strictEqual(Math.round(share('failure') * 12), 400);
      assert.strictEqual(Math.round(share('success') * 12), 500);
    });

    describe('the summary sentence', () => {
      let sentence = async (spec: Spec) => {
        let { summary } = build(spec);
        await checksLoaded();
        return summary();
      };

      it('reports when all checks are successes', async () => {
        assert.strictEqual(
          await sentence({ state: 'SUCCESS', contexts: ['SUCCESS', 'SUCCESS'], suites: [{ ...ok, runs: [ok, ok] }, { ...ok, runs: [ok, ok] }] }),
          'All checks succeeded'
        );
      });

      it('reports when all checks have failed', async () => {
        let timedOut = { status: 'COMPLETED', conclusion: 'TIMED_OUT' };
        let cancelled = { status: 'COMPLETED', conclusion: 'CANCELLED' };
        assert.strictEqual(
          await sentence({
            state: 'ERROR',
            contexts: ['FAILURE', 'ERROR'],
            suites: [{ ...timedOut, runs: [timedOut, timedOut] }, { ...failed, runs: [failed, cancelled] }]
          }),
          'All checks failed'
        );
      });

      let actionRequired = { status: 'COMPLETED', conclusion: 'ACTION_REQUIRED' };
      let cancelled = { status: 'COMPLETED', conclusion: 'CANCELLED' };

      it('reports counts of mixed results, with proper pluralization', async () => {
        assert.strictEqual(
          await sentence({
            state: 'ERROR',
            contexts: ['PENDING', 'FAILURE', 'SUCCESS'],
            suites: [{ ...running, runs: [running, ok, ok] }, { ...failed, runs: [failed, cancelled, actionRequired] }]
          }),
          '2 pending, 4 failing, and 3 successful checks'
        );
      });

      it('omits missing "pending" category', async () => {
        assert.strictEqual(
          await sentence({
            state: 'PENDING',
            contexts: ['FAILURE', 'SUCCESS'],
            suites: [{ ...running, runs: [ok, ok] }, { ...failed, runs: [failed, cancelled, actionRequired] }]
          }),
          '4 failing and 3 successful checks'
        );
      });

      it('omits missing "failing" category', async () => {
        assert.strictEqual(
          await sentence({
            state: 'ERROR',
            contexts: ['PENDING', 'SUCCESS'],
            suites: [{ ...running, runs: [running, ok, ok] }, { ...ok, runs: [ok] }]
          }),
          '2 pending and 4 successful checks'
        );
      });

      it('omits missing "successful" category', async () => {
        assert.strictEqual(
          await sentence({
            state: 'ERROR',
            contexts: ['PENDING', 'FAILURE'],
            suites: [{ ...running, runs: [running] }, { ...failed, runs: [failed, cancelled] }]
          }),
          '2 pending and 3 failing checks'
        );
      });

      it('uses a singular noun for a single check', async () => {
        assert.strictEqual(await sentence({ state: 'PENDING', contexts: ['PENDING'] }), '1 pending check');
      });
    });

    it('renders a context view for each status context', async () => {
      let { container } = build({ state: 'SUCCESS', contexts: ['SUCCESS', 'FAILURE', 'PENDING'] });
      await checksLoaded();
      let names = Array.from(container.querySelectorAll('.github-PrStatuses-list-item-context strong'), (el) => el.textContent);
      assert.strictEqual(names.filter((n) => n?.startsWith('context')).length, 3);
    });

    it('renders a check suite view for each check suite', async () => {
      let { container } = build({ state: null, suites: [{ ...ok }, { ...failed }, { ...running }] });
      await checksLoaded();
      let names = Array.from(container.querySelectorAll('.github-PrStatuses-list-item-context strong'), (el) => el.textContent);
      assert.deepEqual(names, ['app0', 'app1', 'app2']);
    });

    describe('the PeriodicRefresher to update status checks', () => {
      it('refetches with the current pull request ID', async () => {
        build({ state: 'SUCCESS' });
        await checksLoaded();
        let suiteFetches = github.requestsFor('checkSuitesAccumulatorQuery').length;
        refresher!.refreshNow(true);
        await waitForCondition(() => github.requestsFor('prStatusesViewRefetchQuery').length > 0, 'the refetch');
        assert.strictEqual(github.requestsFor('prStatusesViewRefetchQuery')[0].variables.id, 'pr0');
        // The checks are refetched too.
        await waitForCondition(() => github.requestsFor('checkSuitesAccumulatorQuery').length > suiteFetches, 'the checks refetch');
      });

      it('is configured with a short interval when all checks are pending', async () => {
        build({ state: 'PENDING' });
        await checksLoaded();
        assert.strictEqual(refresher!.options.interval(), PENDING);
      });

      it('is configured with a longer interval once all checks are completed', async () => {
        build({ state: 'FAILURE' });
        await checksLoaded();
        assert.strictEqual(refresher!.options.interval(), COMPLETED);
      });

      it('changes its interval as check suite and run results arrive', async () => {
        build({ state: 'SUCCESS', suites: [{ ...running }, { ...ok }] });
        await checksLoaded();
        assert.strictEqual(refresher!.options.interval(), PENDING);
      });

      it('changes its interval when the component is re-rendered', async () => {
        let { setPr } = build({ state: 'PENDING' });
        await checksLoaded();
        assert.strictEqual(refresher!.options.interval(), PENDING);
        setPr({ state: 'SUCCESS', contexts: ['SUCCESS', 'SUCCESS'] });
        assert.strictEqual(refresher!.options.interval(), COMPLETED);
      });

      it('destroys the refresher on unmount', async () => {
        let { unmount } = build({ state: 'SUCCESS' });
        await checksLoaded();
        let destroy = spyOn(refresher!, 'destroy').andCallThrough();
        unmount();
        assert.isTrue(destroy.wasCalled);
      });
    });
  });
});
