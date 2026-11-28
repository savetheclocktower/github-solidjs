import { Disposable } from 'atom';

import GithubTabHeaderContainer from '../../lib/containers/github-tab-header-container';
import { getEndpoint } from '../../lib/models/endpoint';
import { INSUFFICIENT, UNAUTHENTICATED } from '../../lib/shared/keytar-strategy';

import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: GitHub is a fake `fetch` (urql uses it) instead of a Relay
// QueryRenderer's render prop, and the user is read from the rendered header:
// its avatar and title.

describe('GithubTabHeaderContainer', () => {
  /** Answers the viewer query when the spec says so. */
  let answer: ((body: object) => void) | null;

  beforeEach(() => {
    answer = null;
    spyOn(window, 'fetch').andCallFake((() =>
      new Promise((resolve) => {
        answer = (body) =>
          resolve(new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } }));
      })) as never);
  });

  function build(token: unknown = '1234') {
    return renderWithPulsar(() => (
      <GithubTabHeaderContainer
        endpoint={getEndpoint('github.com')}
        token={token as never}
        currentWorkDir={undefined}
        contextLocked={false}
        changeWorkingDirectory={async () => {}}
        setContextLock={async () => {}}
        getCurrentWorkDirs={() => new Set()}
        onDidChangeWorkDirs={() => new Disposable()}
      />
    ));
  }

  let avatar = () => document.querySelector<HTMLImageElement>('.github-Project-avatar');
  /** Whether the header shows a (non-null) user. */
  let showsUser = () => !!avatar() && avatar()!.getAttribute('title') !== '@null';

  for (let [name, token] of [
    ['the token is still loading', null],
    ['no token is found', UNAUTHENTICATED],
    ['the token has insufficient OAuth scopes', INSUFFICIENT],
    ['there was an error acquiring the token', new Error('oops')]
  ] as const) {
    it(`renders a null user if ${name}`, () => {
      build(token);
      assert.isNotNull(avatar());
      assert.isFalse(showsUser());
    });
  }

  it('renders a null user while the GraphQL query is being performed', async () => {
    build();
    await waitForCondition(() => !!answer, 'the query');
    // The header (with its workdir picker and lock) is there meanwhile.
    assert.isNotNull(avatar());
    assert.isNotNull(document.querySelector('.github-Project-lock'));
    assert.isFalse(showsUser());
  });

  it('renders the controller once results have arrived', async () => {
    build();
    await waitForCondition(() => !!answer, 'the query');
    answer!({
      data: {
        viewer: { name: 'user', email: 'us3r@email.com', avatarUrl: 'https://imageurl.com/test.jpg', login: 'us3rh4nd13' }
      }
    });

    await waitForCondition(() => showsUser(), 'the user shown');
    assert.strictEqual(avatar()!.getAttribute('src'), 'https://imageurl.com/test.jpg');
    assert.strictEqual(avatar()!.getAttribute('title'), '@us3rh4nd13');
  });

  it('keeps the token out of the page', () => {
    build('a-secret-token');
    assert.notInclude(document.body.innerHTML, 'a-secret-token');
  });
});
