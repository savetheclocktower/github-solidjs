import { TextBuffer, TextEditorElement } from 'atom';
import { createSignal } from 'solid-js';

import { GithubClientContext } from '../../lib/hooks/use-github-client';
import TabGroup from '../../lib/tab-group';
import RepositoryHomeSelectionView, {
  RepositoryHomeSelectionUser
} from '../../lib/views/repository-home-selection-view';
import { assert, calledWith, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

type Org = {
  id: string;
  login?: string;
  avatarUrl?: string;
  viewerCanCreateRepositories?: boolean;
};

/** A user and one page of their organizations, as the fragment returns them. */
function buildUser(
  orgs: Org[],
  {
    id = 'user0',
    login = 'me',
    avatarUrl = 'https://avatars.example/me',
    hasNextPage = false,
    endCursor = null as string | null
  } = {}
): RepositoryHomeSelectionUser {
  return {
    id,
    login,
    avatarUrl,
    organizations: {
      pageInfo: { hasNextPage, endCursor },
      edges: orgs.map((org) => ({
        cursor: org.id,
        node: {
          id: org.id,
          login: org.login ?? org.id,
          avatarUrl: org.avatarUrl ?? `https://avatars.example/${org.id}`,
          viewerCanCreateRepositories: org.viewerCanCreateRepositories ?? true
        }
      }))
    }
  } as RepositoryHomeSelectionUser;
}

/**
 * A GitHub client that answers the view's own query with `pages`, keyed by
 * the organization cursor it asks for (`null` for the first page).
 */
function fakeClient(pages: Map<string | null, RepositoryHomeSelectionUser>) {
  let query = jasmine
    .createSpy('query')
    .andCallFake(async (_doc: unknown, vars: { organizationCursor: string | null }) => ({
      data: { node: pages.get(vars.organizationCursor ?? null) }
    }));
  return { query } as unknown as import('@urql/core').Client & { query: jasmine.Spy };
}

describe('RepositoryHomeSelectionView', () => {
  let didChangeOwnerID: jasmine.Spy;

  beforeEach(() => {
    didChangeOwnerID = jasmine.createSpy('didChangeOwnerID');
  });

  function render({
    user,
    isLoading = false,
    nameBuffer = new TextBuffer(),
    selectedOwnerID = '',
    client = fakeClient(new Map(user ? [[null, user]] : []))
  }: {
    user?: RepositoryHomeSelectionUser;
    isLoading?: boolean;
    nameBuffer?: TextBuffer;
    selectedOwnerID?: string;
    client?: ReturnType<typeof fakeClient>;
  } = {}) {
    let [ownerID, setOwnerID] = createSignal(selectedOwnerID);
    let result = renderWithPulsar(() => (
      <GithubClientContext.Provider value={{ client: () => client, token: () => 'token' }}>
        <RepositoryHomeSelectionView
          user={user}
          isLoading={isLoading}
          nameBuffer={nameBuffer}
          selectedOwnerID={ownerID()}
          tabGroup={new TabGroup()}
          didChangeOwnerID={didChangeOwnerID}
        />
      </GithubClientContext.Provider>
    ));
    let find = <T extends Element = HTMLElement>(selector: string) =>
      result.container.querySelector<T>(selector);
    let openList = () =>
      find('.solid-select-control')!.dispatchEvent(
        new MouseEvent('click', { bubbles: true })
      );
    let options = () =>
      Array.from(result.container.querySelectorAll<HTMLElement>('.solid-select-option'));
    let ownerNames = () =>
      options().map((el) => el.querySelector('.github-RepositoryHome-ownerName')?.textContent);
    let valueElement = () => find('.solid-select-single-value');
    return { ...result, find, openList, options, ownerNames, valueElement, setOwnerID, client };
  }

  it('lays out the owner, separator, and name as one row', () => {
    let view = render({ user: buildUser([]) });
    let row = view.find('.github-RepositoryHome');
    assert.isNotNull(row);
    assert.isNotNull(row!.querySelector('.github-RepositoryHome-owner'));
    assert.isNotNull(row!.querySelector('.github-RepositoryHome-separator'));
  });

  it('disables the owner list while loading', () => {
    let view = render({ user: buildUser([]), isLoading: true });
    assert.isTrue(view.find<HTMLInputElement>('.solid-select-input')!.disabled);
  });

  it('passes the provided buffer to the name field', () => {
    let nameBuffer = new TextBuffer();
    let view = render({ user: buildUser([]), nameBuffer });
    let editor = view.find<TextEditorElement>('atom-text-editor')!;
    assert.strictEqual(editor.getModel().getBuffer(), nameBuffer);
  });

  it('offers the user and their organizations as owners', async () => {
    let view = render({
      user: buildUser([
        { id: 'org0', login: 'enabled', viewerCanCreateRepositories: true },
        { id: 'org1', login: 'disabled', viewerCanCreateRepositories: false }
      ])
    });
    view.openList();
    await waitForCondition(() => view.options().length === 3);

    assert.deepEqual(view.ownerNames(), ['me', 'enabled', 'disabled']);
    assert.deepEqual(
      view.options().map((el) => el.dataset.disabled),
      ['false', 'false', 'true']
    );
  });

  it('shows each owner with its avatar, and notes owners the user cannot create repositories under', async () => {
    let view = render({
      user: buildUser([
        { id: 'org0', login: 'atom', avatarUrl: 'https://avatars.example/atom', viewerCanCreateRepositories: false }
      ])
    });
    view.openList();
    await waitForCondition(() => view.options().length === 2);

    let [me, atomOrg] = view.options();
    assert.strictEqual(me.querySelector('img')!.getAttribute('src'), 'https://avatars.example/me');
    assert.isNull(me.querySelector('.github-RepositoryHome-ownerUnwritable'));
    assert.strictEqual(atomOrg.querySelector('img')!.getAttribute('src'), 'https://avatars.example/atom');
    assert.strictEqual(
      atomOrg.querySelector('.github-RepositoryHome-ownerUnwritable')!.textContent!.trim(),
      '(insufficient permissions)'
    );

    // The chosen owner is shown the same way.
    assert.strictEqual(
      view.valueElement()!.querySelector('.github-RepositoryHome-ownerName')!.textContent,
      'me'
    );
  });

  it('loads more organizations while there are more pages', async () => {
    let page0 = buildUser([{ id: 'org0' }, { id: 'org1' }], { hasNextPage: true, endCursor: 'c1' });
    let page1 = buildUser([{ id: 'org2' }, { id: 'org3' }], { hasNextPage: true, endCursor: 'c3' });
    let page2 = buildUser([{ id: 'org4' }], { hasNextPage: false });
    let client = fakeClient(new Map([[null, page0], ['c1', page1], ['c3', page2]]));
    let view = render({ user: page0, client });

    view.openList();
    await waitForCondition(() => view.options().length === 6, 'all pages to load', 4000);
    assert.deepEqual(view.ownerNames(), ['me', 'org0', 'org1', 'org2', 'org3', 'org4']);

    // No more requests once the last page has loaded.
    let calls = client.query.callCount;
    await new Promise((resolve) => setTimeout(resolve, 700));
    assert.equal(client.query.callCount, calls);
  });

  it('shows the owner chosen by its parent, following changes', async () => {
    let view = render({
      user: buildUser([
        { id: 'org0', login: 'zero' },
        { id: 'org1', login: 'one' }
      ]),
      selectedOwnerID: 'user0'
    });
    let shownOwner = () =>
      view.valueElement()?.querySelector('.github-RepositoryHome-ownerName')?.textContent;
    await waitForCondition(() => shownOwner() === 'me');

    view.setOwnerID('org1');

    await waitForCondition(() => shownOwner() === 'one');
  });

  it('reports a newly chosen owner', async () => {
    let view = render({ user: buildUser([{ id: 'org0', login: 'ansible' }]) });
    view.openList();
    await waitForCondition(() => view.options().length === 2);

    view.options()[1].click();

    assert.isTrue(calledWith(didChangeOwnerID, 'org0'));
  });
});
