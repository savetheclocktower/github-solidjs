import { TextEditor, TextEditorElement } from 'atom';
import { fireEvent } from '@solidjs/testing-library';
import path from 'path';
import { ComponentProps } from 'solid-js';
import { createStore } from 'solid-js/store';

import CreateDialogController from '../../lib/controllers/create-dialog-controller';
import { GithubClientContext } from '../../lib/hooks/use-github-client';
import { configKey } from '../../lib/package-config';
import { RepositoryHomeSelectionUser } from '../../lib/views/repository-home-selection-view';

import { buildUser, fakeClient } from '../github-fakes';
import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof CreateDialogController>;

// Port changes: the original read and called CreateDialogView's props. These
// drive the controller through the rendered dialog instead: its editors
// (repository name, local path, source remote name), its radio buttons
// (visibility, protocol), and its owner picker. The dialog renders into the
// workspace's modal panel, so query `document`.

describe('CreateDialogController', () => {
  beforeEach(() => {
    atom.config.set('core.projectHome', path.join('/home/me/src'));
    atom.config.set(configKey('sourceRemoteName'), 'origin');
    atom.config.set(configKey('remoteFetchProtocol'), 'https');
  });

  function request(identifier: 'create' | 'publish' = 'create', params: Record<string, string> = {}) {
    return {
      identifier,
      getParams: () => params,
      accept: jasmine.createSpy('accept'),
      cancel: jasmine.createSpy('cancel')
    };
  }

  function build(overrides: Partial<Props> & { user?: RepositoryHomeSelectionUser | null } = {}) {
    let user = overrides.user === undefined ? buildUser([{ id: 'org-id', login: 'the-org' }]) : overrides.user;
    let [props, setProps] = createStore<Props>({
      request: request(),
      isLoading: false,
      inProgress: false,
      ...overrides,
      user
    } as Props);
    let client = fakeClient(new Map(user ? [[null, user]] : []));
    let result = renderWithPulsar(() => (
      <GithubClientContext.Provider value={{ client: () => client, token: () => 'token' }}>
        <CreateDialogController {...props} />
      </GithubClientContext.Provider>
    ));
    return { ...result, props, setProps };
  }

  let find = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(`.github-Dialog ${selector}`);
  let editorIn = (selector: string): TextEditor =>
    (find<TextEditorElement>(`atom-text-editor${selector}`) ?? find<TextEditorElement>(`${selector} atom-text-editor`))!.getModel();
  let repoName = () => editorIn('.github-RepositoryHome');
  let localPath = () => editorIn('.github-DirectorySelect-destinationPath');
  let sourceRemoteName = () => editorIn('.github-RemoteConfiguration-sourceRemoteName');
  let radio = (name: string, value: string) => find<HTMLInputElement>(`input[name="${name}"][value="${value}"]`)!;
  let checkedProtocol = () => find<HTMLInputElement>('input[name="protocol"]:checked')?.value;
  let acceptButton = () => document.querySelector<HTMLButtonElement>('.github-Dialog-acceptButton')!;
  let chooseOwner = async (login: string) => {
    find('.github-RepositoryHome .solid-select-control')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    let option = () =>
      Array.from(document.querySelectorAll<HTMLElement>('.github-Dialog .solid-select-option')).find((o) =>
        o.textContent!.includes(login)
      );
    await waitForCondition(() => !!option(), `the ${login} option`);
    option()!.click();
  };
  let ownerShown = () => find('.github-RepositoryHome .solid-select-control')?.textContent ?? '';

  it('synchronizes the source remote name from Atom configuration', () => {
    build();
    assert.strictEqual(sourceRemoteName().getText(), 'origin');

    atom.config.set(configKey('sourceRemoteName'), 'upstream');
    assert.strictEqual(sourceRemoteName().getText(), 'upstream');

    sourceRemoteName().setText('home');
    assert.strictEqual(atom.config.get(configKey('sourceRemoteName')), 'home');

    let set = spyOn(atom.config, 'set').andCallThrough();
    sourceRemoteName().setText('home');
    assert.isFalse(set.wasCalled);
  });

  it('synchronizes the source protocol from Atom configuration', () => {
    build();
    assert.strictEqual(checkedProtocol(), 'https');

    atom.config.set(configKey('remoteFetchProtocol'), 'ssh');
    assert.strictEqual(checkedProtocol(), 'ssh');

    fireEvent.click(radio('protocol', 'https'));
    assert.strictEqual(atom.config.get(configKey('remoteFetchProtocol')), 'https');

    let set = spyOn(atom.config, 'set').andCallThrough();
    fireEvent.click(radio('protocol', 'https'));
    assert.isFalse(set.wasCalled);
  });

  it('begins with an empty owner ID while loading', async () => {
    let req = request();
    let { setProps } = build({ request: req, user: null, isLoading: true });
    // Nothing to accept with yet...
    assert.isTrue(acceptButton().disabled);
    // ...and once the user loads, accepting uses their ID (see below).
    setProps({ user: buildUser([], { id: 'user0' }), isLoading: false } as Partial<Props>);
    repoName().setText('r');
    await waitForCondition(() => !acceptButton().disabled, 'accept enabled');
    fireEvent.click(acceptButton());
    assert.strictEqual(req.accept.mostRecentCall.args[0].ownerID, 'user0');
  });

  it('begins with the owner ID as the viewer ID', async () => {
    build({ user: buildUser([], { id: 'user0', login: 'me' }) });
    await waitForCondition(() => ownerShown().includes('me'), 'the viewer shown as owner');
  });

  describe('initial repository name', () => {
    it('is empty if the initial local path is unspecified', () => {
      build({ request: request('create') });
      assert.isTrue(repoName().isEmpty());
    });

    it('is the base name of the initial local path', () => {
      build({ request: request('publish', { localDir: path.join('/local/directory') }) });
      assert.strictEqual(repoName().getText(), 'directory');
    });
  });

  describe('initial local path', () => {
    it('is the project home directory if unspecified', () => {
      build({ request: request('create') });
      assert.strictEqual(localPath().getText(), path.join('/home/me/src'));
    });

    it('is the provided path from the dialog request', () => {
      build({ request: request('publish', { localDir: path.join('/local/directory') }) });
      assert.strictEqual(localPath().getText(), path.join('/local/directory'));
    });
  });

  describe('repository name and local path name feedback', () => {
    it('matches the repository name to the local path basename when the local path is modified and the repository name is not', () => {
      build();
      assert.isTrue(repoName().isEmpty());
      localPath().setText(path.join('/local/directory'));
      assert.strictEqual(repoName().getText(), 'directory');
    });

    it('leaves the repository name unchanged if it has been modified', () => {
      build();
      repoName().setText('repo-name');
      localPath().setText(path.join('/local/directory'));
      assert.strictEqual(repoName().getText(), 'repo-name');
    });

    it('matches the local path basename to the repository name when the repository name is modified and the local path is not', () => {
      build();
      assert.strictEqual(localPath().getText(), path.join('/home/me/src'));
      repoName().setText('the-repo');
      assert.strictEqual(localPath().getText(), path.join('/home/me/src/the-repo'));
      repoName().setText('different-name');
      assert.strictEqual(localPath().getText(), path.join('/home/me/src/different-name'));
    });

    it('leaves the local path unchanged if it has been modified', () => {
      build();
      localPath().setText(path.join('/some/local/directory'));
      repoName().setText('the-repo');
      assert.strictEqual(localPath().getText(), path.join('/some/local/directory'));
    });
  });

  describe('accept enablement', () => {
    it('enables the accept button when all data is present and non-empty', () => {
      build();
      repoName().setText('the-repo');
      localPath().setText(path.join('/local/path'));
      assert.isFalse(acceptButton().disabled);
    });

    it('disables the accept button if the repo name is empty', () => {
      build();
      repoName().setText('zzz');
      repoName().setText('');
      localPath().setText(path.join('/local/path'));
      assert.isTrue(acceptButton().disabled);
    });

    it('disables the accept button if the local path is empty', () => {
      build();
      repoName().setText('the-repo');
      localPath().setText('');
      assert.isTrue(acceptButton().disabled);
    });

    it('disables the accept button if the source remote name is empty', () => {
      build();
      repoName().setText('the-repo');
      sourceRemoteName().setText('');
      assert.isTrue(acceptButton().disabled);
    });

    it('disables the accept button if user data has not loaded yet', () => {
      build({ user: null });
      assert.isTrue(acceptButton().disabled);
    });

    it('enables the accept button when user data loads', () => {
      let { setProps } = build({ user: null });
      repoName().setText('the-repo');
      localPath().setText(path.join('/local/path'));
      assert.isTrue(acceptButton().disabled);

      setProps({ user: buildUser([]) } as Partial<Props>);
      assert.isFalse(acceptButton().disabled);

      setProps({ isLoading: false });
      assert.isFalse(acceptButton().disabled);
    });
  });

  describe('acceptance', () => {
    it('does nothing if insufficient data is available', () => {
      let req = request();
      build({ request: req });
      repoName().setText('');
      atom.commands.dispatch(document.querySelector('.github-Dialog')!, 'core:confirm');
      assert.isFalse(req.accept.wasCalled);
    });

    it('uses the user ID if the selected owner ID was never changed', () => {
      let req = request();
      let { setProps } = build({ request: req, user: null, isLoading: true });

      setProps({ user: buildUser([], { id: 'my-id' }), isLoading: false } as Partial<Props>);

      repoName().setText('repo-name');
      fireEvent.click(radio('visibility', 'PRIVATE'));
      localPath().setText(path.join('/local/path'));
      fireEvent.click(radio('protocol', 'ssh'));
      sourceRemoteName().setText('upstream');

      fireEvent.click(acceptButton());

      assert.deepEqual(req.accept.mostRecentCall.args[0], {
        ownerID: 'my-id',
        name: 'repo-name',
        visibility: 'PRIVATE',
        localPath: path.join('/local/path'),
        protocol: 'ssh',
        sourceRemoteName: 'upstream'
      });
    });

    it('resolves onAccept with the populated data', async () => {
      let req = request();
      build({ request: req });

      await chooseOwner('the-org');
      repoName().setText('repo-name');
      fireEvent.click(radio('visibility', 'PRIVATE'));
      localPath().setText(path.join('/local/path'));
      fireEvent.click(radio('protocol', 'ssh'));
      sourceRemoteName().setText('upstream');

      fireEvent.click(acceptButton());

      assert.deepEqual(req.accept.mostRecentCall.args[0], {
        ownerID: 'org-id',
        name: 'repo-name',
        visibility: 'PRIVATE',
        localPath: path.join('/local/path'),
        protocol: 'ssh',
        sourceRemoteName: 'upstream'
      });
    });
  });
});
