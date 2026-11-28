import CreateDialogContainer from '../../lib/containers/create-dialog-container';
import { DialogRequests } from '../../lib/controllers/dialogs-controller';
import { getEndpoint } from '../../lib/models/endpoint';
import GitHubLoginModel from '../../lib/models/github-login-model';
import { InMemoryStrategy } from '../../lib/shared/keytar-strategy';
import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

const DOTCOM = getEndpoint('github.com');

describe('CreateDialogContainer', () => {
  let loginModel: GitHubLoginModel;
  /** Pending answers to the viewer query; resolve one to answer it. */
  let answer: ((body: object) => void) | null;
  let fetch: jasmine.Spy;

  beforeEach(() => {
    spyOn(console, 'warn'); // InMemoryStrategy warns that it's in use.
    loginModel = new GitHubLoginModel(InMemoryStrategy);
    answer = null;
    // GitHub's GraphQL API, which answers when the spec says so.
    fetch = spyOn(window, 'fetch').andCallFake((() =>
      new Promise((resolve) => {
        answer = (body) =>
          resolve(
            new Response(JSON.stringify(body), {
              status: 200,
              headers: { 'Content-Type': 'application/json' }
            })
          );
      })) as never);
  });

  let viewer = {
    id: 'user0',
    login: 'me',
    avatarUrl: 'https://avatars.example/me',
    organizations: { pageInfo: { hasNextPage: false, endCursor: null }, edges: [] }
  };

  function render() {
    renderWithPulsar(() => (
      <CreateDialogContainer
        loginModel={loginModel}
        request={DialogRequests.create() as never}
        inProgress={false}
      />
    ));
  }

  let dialog = () => document.querySelector<HTMLElement>('.github-Dialog');
  let ownerInput = () =>
    document.querySelector<HTMLInputElement>('.github-Dialog .github-RepositoryHome-owner .solid-select-input');
  let errors = () =>
    Array.from(document.querySelectorAll('.github-Dialog .error-messages li, .github-Dialog li'), (li) =>
      li.textContent!.trim()
    );
  let logIn = () => loginModel.setToken(DOTCOM.getLoginAccount(), 'good-token');

  it('queries GitHub with the login model’s token', async () => {
    await logIn();
    render();
    await waitForCondition(() => fetch.wasCalled, 'the viewer query');
    let headers = new Headers(fetch.mostRecentCall.args[1].headers);
    assert.strictEqual(headers.get('Authorization'), 'Bearer good-token');
  });

  // Port change: the original rendered nothing until it had a token; this
  // shows the dialog, loading, from the start.
  it('shows the dialog in a loading state until the query completes', async () => {
    await logIn();
    render();
    await waitForCondition(() => !!dialog(), 'the dialog');
    await waitForCondition(() => fetch.wasCalled, 'the viewer query');
    // The owner row is there, disabled, until the viewer has loaded.
    assert.isTrue(
      document.querySelector<HTMLInputElement>('.github-Dialog .github-RepositoryHome-owner .solid-select-input')!
        .disabled
    );
  });

  it('shows an error from the query', async () => {
    await logIn();
    render();
    await waitForCondition(() => answer !== null, 'the viewer query');
    answer!({ errors: [{ message: 'AAHHHHHHH' }] });

    await waitForCondition(() => errors().some((e) => e.includes('AAHHHHHHH')), 'the error');
  });

  it('passes the query’s results on, offering the viewer as an owner', async () => {
    await logIn();
    render();
    await waitForCondition(() => answer !== null, 'the viewer query');
    answer!({ data: { viewer } });

    await waitForCondition(() => ownerInput() !== null && !ownerInput()!.disabled, 'the owner picker');
    let shown = document.querySelector('.github-Dialog .github-RepositoryHome-ownerName');
    assert.strictEqual(shown?.textContent, 'me');
  });

  it('asks the user to log in when there is no token', async () => {
    render();
    await waitForCondition(
      () => errors().some((e) => e.includes('You need to log in to GitHub first.')),
      'the log-in error'
    );
    assert.isFalse(fetch.wasCalled);
  });
});
