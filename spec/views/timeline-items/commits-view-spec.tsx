import CommitsView from '../../../lib/views/timeline-items/commits-view';

import { assert } from '../../helpers';
import { renderWithPulsar } from '../../render';

describe('CommitsView', () => {
  let node = (id: number, author: { name: string | null; user: { login: string } | null }) => ({
    commit: {
      id: `c${id}`,
      author: { ...author, avatarUrl: '' },
      committer: { name: author.name, avatarUrl: '', user: null },
      authoredByCommitter: true,
      sha: `sha${id}`,
      message: '',
      messageHeadlineHTML: '',
      commitUrl: ''
    }
  });
  let text = (nodes: object[]) =>
    renderWithPulsar(() => <CommitsView nodes={nodes as never} onBranch={false} openCommit={() => {}} />).container.textContent!;

  it('renders a header with one user name', () => {
    assert.match(text([node(1, { name: 'FirstName', user: { login: 'FirstLogin' } }), node(2, { name: null, user: null })]), /FirstLogin added/);
  });

  it('renders a header with two user names', () => {
    assert.match(
      text([node(1, { name: 'FirstName', user: { login: 'FirstLogin' } }), node(2, { name: 'SecondName', user: { login: 'SecondLogin' } })]),
      /FirstLogin and SecondLogin added/
    );
  });

  it('renders a header with more than two user names', () => {
    assert.match(
      text([
        node(1, { name: 'FirstName', user: { login: 'FirstLogin' } }),
        node(2, { name: 'SecondName', user: { login: 'SecondLogin' } }),
        node(3, { name: 'ThirdName', user: { login: 'ThirdLogin' } })
      ]),
      /FirstLogin, SecondLogin, and others added/
    );
  });

  it('prefers displaying usernames from user.login', () => {
    assert.match(
      text([node(1, { name: 'FirstName', user: { login: 'FirstLogin' } }), node(2, { name: 'SecondName', user: null })]),
      /FirstLogin and SecondName added/
    );
  });

  it('falls back to generic text if there are no names', () => {
    assert.match(text([node(1, { name: null, user: null }), node(2, { name: null, user: null })]), /Someone added/);
  });

  it('only renders the header if there are multiple commits', () => {
    assert.notMatch(text([node(1, { name: 'FirstName', user: null })]), /added/);
  });
});
