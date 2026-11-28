import { TextBuffer, TextEditorElement } from 'atom';
import { ComponentProps } from 'solid-js';

import { GithubClientContext } from '../../lib/hooks/use-github-client';
import CreateDialogView from '../../lib/views/create-dialog-view';

import { buildUser, fakeClient } from '../github-fakes';
import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof CreateDialogView>;

// Port changes: the request is a plain stub, and the dialog is read from the
// DOM (it renders into the workspace's modal panel, so query `document`).

describe('CreateDialogView', () => {
  function request(identifier: 'create' | 'publish', params: Record<string, string> = {}) {
    return { identifier, getParams: () => params, accept: () => {}, cancel: () => {} };
  }

  function build(overrides: Partial<Props> = {}) {
    let user = buildUser([]);
    let props = {
      request: request('create'),
      isLoading: false,
      inProgress: false,
      user,
      selectedOwnerID: 'user0',
      repoName: new TextBuffer(),
      selectedVisibility: 'PUBLIC',
      localPath: new TextBuffer(),
      sourceRemoteNameBuffer: new TextBuffer(),
      selectedProtocol: 'https',
      didChangeOwnerID: () => {},
      didChangeVisibility: () => {},
      didChangeProtocol: () => {},
      acceptEnabled: true,
      accept: () => {},
      ...overrides
    } as Props;
    let client = fakeClient(new Map([[null, user]]));
    return renderWithPulsar(() => (
      <GithubClientContext.Provider value={{ client: () => client, token: () => 'token' }}>
        <CreateDialogView {...props} />
      </GithubClientContext.Provider>
    ));
  }

  let find = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(`.github-Dialog ${selector}`);
  let localPathEditor = () =>
    (find<TextEditorElement>('atom-text-editor.github-DirectorySelect-destinationPath') ??
      find<TextEditorElement>('.github-DirectorySelect-destinationPath atom-text-editor'))!.getModel();

  it('renders in a loading state when no user data is available', () => {
    build({ user: null, isLoading: true } as Partial<Props>);

    // The owner and name controls are there, waiting for the user to load.
    let home = find('.github-RepositoryHome');
    assert.isNotNull(home);
    assert.isTrue(find<HTMLInputElement>('.github-RepositoryHome-owner .solid-select-input')!.disabled);
  });

  it('customizes dialog text in create mode', () => {
    build({ request: request('create') } as Partial<Props>);

    assert.include(find('.github-Create-header')!.textContent!, 'Create GitHub repository');
    assert.isFalse(localPathEditor().isReadOnly());
    assert.isFalse(find<HTMLButtonElement>('.btn.icon-file-directory')!.disabled);
    assert.strictEqual(document.querySelector('.github-Dialog-acceptButton')!.textContent!.trim(), 'Create');
  });

  it('customizes dialog text and disables local directory controls in publish mode', () => {
    let localPath = new TextBuffer({ text: '/local/directory' });
    build({ request: request('publish', { localDir: '/local/directory' }), localPath } as Partial<Props>);

    assert.include(find('.github-Create-header')!.textContent!, 'Publish GitHub repository');
    assert.isTrue(localPathEditor().isReadOnly());
    assert.isTrue(find<HTMLButtonElement>('.btn.icon-file-directory')!.disabled);
    assert.strictEqual(localPathEditor().getText(), '/local/directory');
    assert.strictEqual(document.querySelector('.github-Dialog-acceptButton')!.textContent!.trim(), 'Publish');
  });
});
