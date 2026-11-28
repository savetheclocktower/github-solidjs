import { fireEvent } from '@solidjs/testing-library';
import moment from 'moment';

import PullRequestCommitView from '../../lib/views/pr-commit-view';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

describe('PullRequestCommitView', () => {
  let defaults = {
    committer: { avatarUrl: 'https://avatars3.githubusercontent.com/u/3781742', name: 'Margaret Hamilton', date: '2018-05-16T21:54:24.500Z' },
    messageHeadline: 'This one weird trick for getting to the moon will blow your mind 🚀',
    messageBody: '',
    shortSha: 'bad1dea',
    sha: 'bad1deaea3d816383721478fc631b5edd0c2b370',
    url: 'https://github.com/atom/github/pull/1684/commits/bad1deaea3d816383721478fc631b5edd0c2b370'
  };

  function build(item: object = {}, props: { onBranch?: boolean; openCommit?: (c: { sha: string }) => void } = {}) {
    let { container } = renderWithPulsar(() => (
      <PullRequestCommitView item={{ ...defaults, ...item } as never} onBranch={props.onBranch ?? true} openCommit={props.openCommit ?? (() => {})} />
    ));
    return (selector: string) => container.querySelector<HTMLElement>(selector);
  }

  it('renders the commit view for commits without message body', () => {
    let find = build();
    assert.strictEqual(find('.github-PrCommitView-title')!.textContent, defaults.messageHeadline);
    assert.include(find('.github-PrCommitView-avatar')!.outerHTML, defaults.committer.avatarUrl);
    let humanized = moment(defaults.committer.date).fromNow();
    assert.strictEqual(find('.github-PrCommitView-metaText')!.textContent, `${defaults.committer.name} committed ${humanized}`);
    assert.include(find('a')!.outerHTML, defaults.url);
    assert.isNull(find('.github-PrCommitView-moreButton'));
    assert.isNull(find('.github-PrCommitView-moreText'));
  });

  it('renders the toggle button for commits with message body', () => {
    let find = build({ messageBody: 'spoiler alert, you will believe what happens next' });
    assert.strictEqual(find('.github-PrCommitView-moreButton')!.textContent, 'show more...');
  });

  it('toggles the commit message body when button is clicked', () => {
    let find = build({ messageBody: 'stuff and things' });
    assert.isNull(find('.github-PrCommitView-moreText'));

    fireEvent.click(find('.github-PrCommitView-moreButton')!);
    assert.strictEqual(find('.github-PrCommitView-moreText')!.textContent, 'stuff and things');
    assert.strictEqual(find('.github-PrCommitView-moreButton')!.textContent, 'hide more...');

    fireEvent.click(find('.github-PrCommitView-moreButton')!);
    assert.isNull(find('.github-PrCommitView-moreText'));
    assert.strictEqual(find('.github-PrCommitView-moreButton')!.textContent, 'show more...');
  });

  describe('if PR is checked out', () => {
    it('shows message headlines as clickable', () => {
      assert.strictEqual(build()('.github-PrCommitView-messageHeadline')!.tagName, 'BUTTON');
    });

    it('opens a commit with the full sha when title is clicked', () => {
      let openCommit = jasmine.createSpy('openCommit');
      let find = build({ sha: 'longsha123' }, { openCommit });
      fireEvent.click(find('button.github-PrCommitView-messageHeadline')!);
      assert.deepEqual(openCommit.mostRecentCall.args[0], { sha: 'longsha123' });
    });
  });

  it('does not show message headlines as clickable if PR is not checked out', () => {
    assert.strictEqual(build({}, { onBranch: false })('.github-PrCommitView-messageHeadline')!.tagName, 'SPAN');
  });
});
