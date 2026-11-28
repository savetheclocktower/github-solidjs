import { fireEvent } from '@solidjs/testing-library';
import moment from 'moment';
import { ComponentProps } from 'solid-js';
import { createStore } from 'solid-js/store';

import { FocusableGroup, FocusableGroupContext, focusStop } from '../../lib/focusable-group';
import { commandName } from '../../lib/package-config';
import RecentCommitsView, { RECENT_COMMIT } from '../../lib/views/recent-commits-view';

import { commitBuilder } from '../builder/commit';
import { assert, calledWith } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof RecentCommitsView>;

/** Stands in for the commit view, the stop before the recent commits list. */
function PreviousStop() {
  return <button class="spec-PreviousStop" ref={focusStop('previous')} />;
}

// Port changes: the clipboard comes from the Atom environment instead of a
// prop. The focus cases run in a real `FocusableGroup` instead of calling the
// view's old advanceFocusFrom/retreatFocusFrom methods.

describe('RecentCommitsView', () => {
  function build(overrides: Partial<Props> = {}) {
    let [props, setProps] = createStore<Props>({
      commits: [],
      isLoading: false,
      selectedCommitSha: '',
      undoLastCommit: () => {},
      openCommit: () => {},
      selectNextCommit: () => {},
      selectPreviousCommit: () => {},
      ...overrides
    });
    let group = new FocusableGroup({ wrap: false });
    let result = renderWithPulsar(() => (
      <FocusableGroupContext.Provider value={group}>
        <PreviousStop />
        <RecentCommitsView {...props} />
      </FocusableGroupContext.Provider>
    ));
    let root = result.container.querySelector<HTMLElement>('.github-RecentCommits')!;
    let rows = () => Array.from(root.querySelectorAll<HTMLElement>('.github-RecentCommit'));
    return { ...result, props, setProps, group, root, rows };
  }

  it('shows a placeholder while commits are empty and loading', () => {
    let { rows, root } = build({ commits: [], isLoading: true });
    assert.lengthOf(rows(), 0);
    assert.strictEqual(root.querySelector('.github-RecentCommits-message')!.textContent, 'Recent commits');
  });

  it('shows a prompting message while commits are empty and not loading', () => {
    let { rows, root } = build({ commits: [], isLoading: false });
    assert.lengthOf(rows(), 0);
    assert.strictEqual(root.querySelector('.github-RecentCommits-message')!.textContent, 'Make your first commit');
  });

  it('renders a RecentCommitView for each commit', () => {
    let commits = ['1', '2', '3'].map((sha) =>
      commitBuilder().sha(sha).messageSubject(`subject ${sha}`).build()
    );
    let { rows } = build({ commits });
    assert.deepEqual(
      rows().map((row) => row.querySelector('.github-RecentCommit-message')!.textContent),
      ['subject 1', 'subject 2', 'subject 3']
    );
  });

  it('scrolls the selected RecentCommitView into visibility', () => {
    let commits = ['0', '1', '2', '3'].map((sha) => commitBuilder().sha(sha).build());
    let { rows, setProps } = build({ commits, selectedCommitSha: '1' });
    let scrollSpy = spyOn(rows()[3] as any, 'scrollIntoViewIfNeeded');

    setProps({ selectedCommitSha: '3' });

    assert.isTrue(calledWith(scrollSpy, false));
  });

  it('renders emojis in the commit subject', () => {
    let commits = [commitBuilder().messageSubject(':heart: :shirt: :smile:').build()];
    let { root } = build({ commits });
    assert.strictEqual(root.querySelector('.github-RecentCommit-message')!.textContent, '❤️ 👕 😄');
  });

  it('renders an avatar corresponding to the GitHub user who authored the commit', () => {
    let commits = ['thr&ee@z.com', 'two@y.com', 'one@x.com'].map((authorEmail, i) =>
      commitBuilder().sha(`1111111111${i}`).addAuthor(authorEmail, authorEmail).build()
    );
    let { root } = build({ commits });
    assert.deepEqual(
      Array.from(root.querySelectorAll('img.github-RecentCommit-avatar')).map((img) => img.getAttribute('src')),
      [
        'https://avatars.githubusercontent.com/u/e?email=thr%26ee%40z.com&s=32',
        'https://avatars.githubusercontent.com/u/e?email=two%40y.com&s=32',
        'https://avatars.githubusercontent.com/u/e?email=one%40x.com&s=32'
      ]
    );
  });

  it('renders multiple avatars for co-authored commits', () => {
    let commits = [
      commitBuilder()
        .addAuthor('thr&ee@z.com', 'thr&ee')
        .addCoAuthor('two@y.com', 'One')
        .addCoAuthor('one@x.com', 'Two')
        .build()
    ];
    let { root } = build({ commits });
    assert.deepEqual(
      Array.from(root.querySelectorAll('img.github-RecentCommit-avatar')).map((img) => img.getAttribute('src')),
      [
        'https://avatars.githubusercontent.com/u/e?email=thr%26ee%40z.com&s=32',
        'https://avatars.githubusercontent.com/u/e?email=two%40y.com&s=32',
        'https://avatars.githubusercontent.com/u/e?email=one%40x.com&s=32'
      ]
    );
  });

  it("renders the commit's relative age", () => {
    let commit = commitBuilder().authorDate(1519848555).build();
    let { root } = build({ commits: [commit] });
    let time = root.querySelector('.github-RecentCommit-time')!;
    assert.strictEqual(time.getAttribute('title'), moment(1519848555000).format('MMM Do, YYYY'));
    assert.isTrue(time.textContent!.length > 0);
  });

  it('renders emoji in the title attribute', () => {
    let commit = commitBuilder().messageSubject(':heart:').messageBody('and a commit body').build();
    let { root } = build({ commits: [commit] });
    assert.strictEqual(
      root.querySelector('.github-RecentCommit-message')!.getAttribute('title'),
      '❤️\n\nand a commit body'
    );
  });

  it('renders the full commit message in a title attribute', () => {
    let commit = commitBuilder()
      .messageSubject('really really really really really really really long')
      .messageBody('and a commit body')
      .build();
    let { root } = build({ commits: [commit] });
    assert.strictEqual(
      root.querySelector('.github-RecentCommit-message')!.getAttribute('title'),
      'really really really really really really really long\n\nand a commit body'
    );
  });

  it('opens a commit on click, preserving keyboard focus', () => {
    let openCommit = jasmine.createSpy('openCommit');
    let commits = ['0', '1', '2'].map((sha) => commitBuilder().sha(sha).build());
    let { rows } = build({ commits, openCommit, selectedCommitSha: '2' });

    fireEvent.click(rows()[1]);

    assert.isTrue(calledWith(openCommit, { sha: '1', preserveFocus: true }));
  });

  describe('keybindings', () => {
    it('advances to the next commit on core:move-down', () => {
      let selectNextCommit = jasmine.createSpy('selectNextCommit');
      let { root } = build({ selectNextCommit });
      atom.commands.dispatch(root, 'core:move-down');
      assert.isTrue(selectNextCommit.wasCalled);
    });

    it('retreats to the previous commit on core:move-up', () => {
      let selectPreviousCommit = jasmine.createSpy('selectPreviousCommit');
      let { root } = build({ selectPreviousCommit });
      atom.commands.dispatch(root, 'core:move-up');
      assert.isTrue(selectPreviousCommit.wasCalled);
    });

    it('opens the currently selected commit and does not preserve focus on github:dive', () => {
      let openCommit = jasmine.createSpy('openCommit');
      let { root } = build({ openCommit, selectedCommitSha: '1234' });
      atom.commands.dispatch(root, commandName('dive'));
      assert.isTrue(calledWith(openCommit, { sha: '1234', preserveFocus: false }));
    });
  });

  describe('focus management', () => {
    it('keeps focus when advancing', async () => {
      let { group, root } = build();
      assert.isTrue(await group.focus(RECENT_COMMIT));
      await group.move('forward');
      assert.strictEqual(document.activeElement, root);
    });

    it('retreats focus to the CommitView when retreating', async () => {
      let { group, container } = build();
      await group.focus(RECENT_COMMIT);
      await group.move('backward');
      assert.strictEqual(document.activeElement, container.querySelector('.spec-PreviousStop'));
    });

    it('does nothing from a focus outside the group', async () => {
      let { group, root } = build();
      let outside = document.createElement('button');
      root.parentElement!.appendChild(outside);
      outside.focus();
      await group.move('forward');
      assert.strictEqual(document.activeElement, outside);
      await group.move('backward');
      assert.strictEqual(document.activeElement, outside);
    });
  });

  describe('copying details of a commit', () => {
    let rows: () => HTMLElement[];
    let write: jasmine.Spy;

    beforeEach(() => {
      let commits = [
        commitBuilder().sha('0000').messageSubject('subject 0').build(),
        commitBuilder().sha('1111').messageSubject('subject 1').build(),
        commitBuilder().sha('2222').messageSubject('subject 2').build()
      ];
      write = spyOn(atom.clipboard, 'write');
      ({ rows } = build({ commits }));
    });

    it('copies the commit sha on github:copy-commit-sha', () => {
      atom.commands.dispatch(rows()[1], commandName('copy-commit-sha'));
      assert.isTrue(calledWith(write, '1111'));
    });

    it('copies the commit subject on github:copy-commit-subject', () => {
      atom.commands.dispatch(rows()[1], commandName('copy-commit-subject'));
      assert.isTrue(calledWith(write, 'subject 1'));
    });
  });
});
