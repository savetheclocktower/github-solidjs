import { fireEvent } from '@solidjs/testing-library';

import CommitView from '../../../lib/views/timeline-items/commit-view';

import { assert } from '../../helpers';
import { renderWithPulsar } from '../../render';

describe('CommitView', () => {
  function build(commit: object = {}, props: { onBranch?: boolean; openCommit?: (p: { sha: string }) => void } = {}) {
    let { container } = renderWithPulsar(() => (
      <CommitView
        commit={{
          author: { name: 'author_name', avatarUrl: 'URL1', user: { login: 'author_login' } },
          committer: { name: 'committer_name', email: 'committer@example.com', avatarUrl: 'URL2', user: { login: 'committer_login' } },
          authoredByCommitter: false,
          sha: 'e6c80aa37dc6f7a5e5491e0ed6e00ec2c812b1a5',
          message: 'commit message',
          messageHeadlineHTML: '<h1>html</h1>',
          commitUrl: 'https://github.com/aaa/bbb/commit/123abc',
          ...commit
        } as never}
        onBranch={props.onBranch ?? false}
        openCommit={props.openCommit ?? (() => {})}
      />
    ));
    let avatars = () => Array.from(container.querySelectorAll<HTMLImageElement>('img.author-avatar'));
    return { container, avatars, titles: () => avatars().map((img) => img.title) };
  }

  it('prefers displaying usernames from `user.login`', () => {
    assert.deepEqual(build().titles(), ['author_login', 'committer_login']);
  });

  it('displays the names if there are no usernames', () => {
    let { titles } = build({
      author: { name: 'author_name', avatarUrl: '', user: null },
      committer: { name: 'committer_name', avatarUrl: '', user: null }
    });
    assert.deepEqual(titles(), ['author_name', 'committer_name']);
  });

  it('ignores committer when it is authored by the same person', () => {
    let { titles } = build({
      author: { name: 'author_name', avatarUrl: '', user: { login: 'author_login' } },
      committer: { name: 'author_name', avatarUrl: '', user: null },
      authoredByCommitter: true
    });
    assert.deepEqual(titles(), ['author_login']);
  });

  it('ignores the committer when it is authored by GitHub', () => {
    assert.deepEqual(build({ committer: { name: 'GitHub', avatarUrl: '', user: null } }).titles(), ['author_login']);
  });

  it('ignores the committer when it uses the GitHub no-reply address', () => {
    assert.deepEqual(
      build({ committer: { name: 'Someone', email: 'noreply@github.com', avatarUrl: '', user: null } }).titles(),
      ['author_login']
    );
  });

  it('renders avatar URLs', () => {
    assert.deepEqual(build().avatars().map((img) => img.getAttribute('src')), ['URL1', 'URL2']);
  });

  it('shows the full commit message as tooltip', () => {
    let { container } = build({ message: 'full message' });
    assert.strictEqual(container.querySelector('.commit-message-headline span')!.getAttribute('title'), 'full message');
  });

  it('renders commit message headline', () => {
    let { container } = build({ messageHeadlineHTML: '<h1>inner HTML</h1>' });
    assert.include(container.querySelector('.commit-message-headline')!.innerHTML, '<h1>inner HTML</h1>');
  });

  it('renders commit sha', () => {
    assert.strictEqual(build().container.querySelector('.commit-sha')!.textContent, 'e6c80aa3');
  });

  it('opens a CommitDetailItem on click when the commit is on a branch', () => {
    let openCommit = jasmine.createSpy('openCommit');
    let { container } = build({}, { openCommit, onBranch: true });
    fireEvent.click(container.querySelector('.commit-message-headline button')!);
    assert.deepEqual(openCommit.mostRecentCall.args[0], { sha: 'e6c80aa37dc6f7a5e5491e0ed6e00ec2c812b1a5' });
  });

  it('renders the message headline as a span when the commit is not on a branch', () => {
    let { container } = build({}, { onBranch: false });
    assert.isNotNull(container.querySelector('.commit-message-headline span'));
    assert.isNull(container.querySelector('.commit-message-headline button'));
  });
});
