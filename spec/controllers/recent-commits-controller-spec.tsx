import { ComponentProps } from 'solid-js';
import { createStore } from 'solid-js/store';

import RecentCommitsController from '../../lib/controllers/recent-commits-controller';
import { FocusableGroup, FocusableGroupContext } from '../../lib/focusable-group';
import CommitDetailItem from '../../lib/items/commit-detail-item';
import Repository from '../../lib/models/repository';
import { commandName } from '../../lib/package-config';
import { RECENT_COMMIT } from '../../lib/views/recent-commits-view';

import { commitBuilder } from '../builder/commit';
import { assert, buildRepository, calledWith, cloneRepository, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof RecentCommitsController>;

// Port changes: the controller's state is read from the rendered list (the
// `is-selected` row) instead of the view's props. Dropped: "passes the
// clipboard" (the view gets it from the Atom environment), "records an event"
// (telemetry removed), and "forwards focus management methods" (the view
// registers a focus stop instead). Focus cases go through a real
// `FocusableGroup`.

describe('RecentCommitsController', () => {
  let workdirPath: string;
  let repository: Repository;

  beforeEach(async () => {
    jasmine.useRealClock();
    workdirPath = await cloneRepository('three-files');
    repository = await buildRepository(workdirPath);
  });

  function build(overrides: Partial<Props> = {}) {
    let [props, setProps] = createStore<Props>({
      commits: [],
      isLoading: false,
      undoLastCommit: () => {},
      repository,
      ...overrides
    });
    let group = new FocusableGroup({ wrap: false });
    let result = renderWithPulsar(() => (
      <FocusableGroupContext.Provider value={group}>
        <RecentCommitsController {...props} />
      </FocusableGroupContext.Provider>
    ));
    let root = result.container.querySelector<HTMLElement>('.github-RecentCommits')!;
    let rows = () => Array.from(root.querySelectorAll<HTMLElement>('.github-RecentCommit'));
    let selectedSha = () => {
      let index = rows().findIndex((row) => row.classList.contains('is-selected'));
      return index === -1 ? '' : props.commits[index].getSha();
    };
    let dispatch = (command: string) => atom.commands.dispatch(root, command);
    return { ...result, props, setProps, group, root, rows, selectedSha, dispatch };
  }

  function commitsWithShas(...shas: string[]) {
    return shas.map((sha) => commitBuilder().sha(sha).messageSubject(`subject ${sha}`).build());
  }

  it('passes recent commits to the RecentCommitsView', () => {
    let { rows } = build({ commits: commitsWithShas('1', '2', '3') });
    assert.deepEqual(
      rows().map((row) => row.querySelector('.github-RecentCommit-message')!.textContent),
      ['subject 1', 'subject 2', 'subject 3']
    );
  });

  it('passes fetch progress to the RecentCommitsView', () => {
    let { root } = build({ isLoading: true });
    assert.strictEqual(root.querySelector('.github-RecentCommits-message')!.textContent, 'Recent commits');
  });

  describe('openCommit({sha, preserveFocus})', () => {
    it('opens a commit detail item', async () => {
      let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve(undefined) as never);
      let sha = 'asdf1234';
      let { dispatch } = build({ commits: commitsWithShas(sha) });
      // Select it, then dive (which doesn't preserve focus).
      dispatch('core:move-down');
      dispatch(commandName('dive'));

      await waitForCondition(() => open.wasCalled, 'workspace.open');
      assert.strictEqual(
        open.mostRecentCall.args[0],
        CommitDetailItem.buildURI(workdirPath, sha)
      );
    });

    it('preserves keyboard focus within the RecentCommitsView when requested', async () => {
      let sha = 'asdf1234';
      let item = new CommitDetailItem(CommitDetailItem.buildURI(workdirPath, sha));
      let preventFocus = spyOn(item, 'preventFocus').andCallThrough();
      spyOn(atom.workspace, 'open').andReturn(Promise.resolve(item) as never);

      let { rows, group, root } = build({ commits: commitsWithShas(sha) });
      let focus = spyOn(group, 'focus').andCallThrough();
      rows()[0].click();

      await waitForCondition(() => preventFocus.wasCalled, 'preventFocus');
      assert.isTrue(calledWith(focus, RECENT_COMMIT));
      await waitForCondition(() => document.activeElement === root, 'focus on the list');
    });
  });

  describe('commit navigation', () => {
    let h: ReturnType<typeof build>;

    beforeEach(() => {
      h = build({ commits: commitsWithShas('1', '2', '3', '4', '5') });
    });

    function selectSha(sha: string) {
      // Get there with the keyboard, as the original set state directly.
      for (let i = 0; i < Number(sha); i++) h.dispatch('core:move-down');
      assert.strictEqual(h.selectedSha(), sha);
    }

    describe('selectNextCommit', () => {
      it('selects the first commit if there is no selection', () => {
        assert.strictEqual(h.selectedSha(), '');
        h.dispatch('core:move-down');
        assert.strictEqual(h.selectedSha(), '1');
      });

      it('selects the next commit in sequence', () => {
        selectSha('2');
        h.dispatch('core:move-down');
        assert.strictEqual(h.selectedSha(), '3');
      });

      it('remains on the last commit', () => {
        selectSha('5');
        h.dispatch('core:move-down');
        assert.strictEqual(h.selectedSha(), '5');
      });
    });

    describe('selectPreviousCommit', () => {
      it('selects the first commit if there is no selection', () => {
        assert.strictEqual(h.selectedSha(), '');
        h.dispatch('core:move-up');
        assert.strictEqual(h.selectedSha(), '1');
      });

      it('selects the previous commit in sequence', () => {
        selectSha('3');
        h.dispatch('core:move-up');
        assert.strictEqual(h.selectedSha(), '2');
      });

      it('remains on the first commit', () => {
        selectSha('1');
        h.dispatch('core:move-up');
        assert.strictEqual(h.selectedSha(), '1');
      });
    });
  });

  describe('focus management', () => {
    it('selects the first commit when focus enters the component', async () => {
      let { group, selectedSha } = build({ commits: commitsWithShas('0', '1', '2') });
      assert.isTrue(await group.focus(RECENT_COMMIT));
      await waitForCondition(() => selectedSha() === '0', 'first commit selected');
    });

    it('leaves an existing commit selection alone', async () => {
      let { group, selectedSha, dispatch } = build({ commits: commitsWithShas('0', '1', '2') });
      dispatch('core:move-down');
      dispatch('core:move-down');
      dispatch('core:move-down');
      assert.strictEqual(selectedSha(), '2');

      assert.isTrue(await group.focus(RECENT_COMMIT));
      assert.strictEqual(selectedSha(), '2');
    });

    it('disregards an unrecognized focus', async () => {
      let { group, selectedSha } = build({ commits: commitsWithShas('0', '1', '2') });
      assert.isFalse(await group.focus('unrecognized'));
      assert.strictEqual(selectedSha(), '');
    });
  });

  describe('workspace tracking', () => {
    beforeEach(() => {
      let sub = atom.workspace.addOpener((uri) =>
        uri.includes('://commit-detail') ? (new CommitDetailItem(uri) as never) : undefined
      );
      // eslint-disable-next-line jasmine/no-global-setup
      afterEach(() => sub.dispose());
    });

    it('updates the selected sha when its CommitDetailItem is activated', async () => {
      let { selectedSha } = build({ commits: commitsWithShas('abcdef', '1') });
      await atom.workspace.open(CommitDetailItem.buildURI(workdirPath, 'abcdef'));
      await waitForCondition(() => selectedSha() === 'abcdef', 'selection follows the item');
    });

    it('silently disregards items with no getURI method', async () => {
      let { selectedSha } = build({ commits: commitsWithShas('abcdef') });
      // (It needs an element, or Pulsar can't show it.)
      await atom.workspace.open({ element: document.createElement('div') } as never);
      assert.strictEqual(selectedSha(), '');
    });

    it('silently disregards items that do not match the CommitDetailItem URI pattern', async () => {
      let { selectedSha } = build({ commits: commitsWithShas('abcdef') });
      await atom.workspace.open(__filename);
      assert.strictEqual(selectedSha(), '');
    });
  });
});
