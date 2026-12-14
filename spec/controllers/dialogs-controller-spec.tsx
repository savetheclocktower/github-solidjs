import { TextEditor, TextEditorElement } from 'atom';
import { fireEvent } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';

import DialogsController, { AbstractDialogRequest, DialogRequests } from '../../lib/controllers/dialogs-controller';
import { GitError } from '../../lib/git-shell-out-strategy';
import GitHubLoginModel from '../../lib/models/github-login-model';
import { InMemoryStrategy } from '../../lib/shared/keytar-strategy';

import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: the original found each dialog component and called its
// `request` prop. These look at the dialog the controller renders (in the
// workspace's modal panel, so query `document`) and use it: its fields, its
// accept and cancel buttons. The create and publish dialogs can't accept
// without a logged-in GitHub user; RootController's spec covers accepting
// them.

describe('DialogsController', () => {
  let loginModel: GitHubLoginModel;

  beforeEach(() => {
    jasmine.useRealClock();
    spyOn(console, 'warn'); // InMemoryStrategy warns that it's in use.
    loginModel = new GitHubLoginModel(InMemoryStrategy);
  });

  function build(request: AbstractDialogRequest) {
    let [current, setCurrent] = createSignal(request);
    let result = renderWithPulsar(() => <DialogsController loginModel={loginModel} request={current()} />);
    return { ...result, setRequest: setCurrent };
  }

  let dialog = () => document.querySelector<HTMLElement>('.github-Dialog');
  let editors = (): TextEditor[] =>
    Array.from(document.querySelectorAll<TextEditorElement>('.github-Dialog atom-text-editor')).map((e) => e.getModel());
  let acceptButton = () => document.querySelector<HTMLButtonElement>('.github-Dialog-acceptButton')!;
  let cancelButton = () => document.querySelector<HTMLButtonElement>('.github-Dialog-cancelButton')!;
  let progress = () => document.querySelector('.github-Dialog .github-DialogProgress-message');
  let errorMessages = () =>
    Array.from(document.querySelectorAll('.github-Dialog .error-messages li'), (li) => li.textContent!.trim());

  it('renders nothing when a null dialog request is provided', () => {
    build(DialogRequests.null);
    assert.isNull(dialog());
  });

  it('renders a chosen dialog when the appropriate DialogRequest is provided', () => {
    build(DialogRequests.init({ dirPath: __dirname }));
    assert.isNotNull(dialog());
    assert.strictEqual(acceptButton().textContent!.trim(), 'Init');
  });

  it('passes inProgress to the dialog when the accept callback is asynchronous', async () => {
    let completeWork = (_value: unknown) => {};
    let accept = jasmine.createSpy('accept').andReturn(new Promise((resolve) => (completeWork = resolve)));
    let request = DialogRequests.init({ dirPath: '/not/home' });
    request.onProgressingAccept(accept);

    build(request);
    assert.isNull(progress());
    assert.isFalse(accept.wasCalled);

    fireEvent.click(acceptButton());
    await waitForCondition(() => !!progress(), 'in progress');
    assert.deepEqual(accept.mostRecentCall.args, ['/not/home', 'sha1']);

    completeWork('some-result');
    await waitForCondition(() => !progress(), 'no longer in progress');
  });

  describe('error handling', () => {
    it('passes a raised error to the dialog when raised during a synchronous accept callback', async () => {
      let request = DialogRequests.init({ dirPath: __dirname });
      request.onAccept(() => {
        throw new Error('wtf');
      });
      build(request);

      fireEvent.click(acceptButton());

      await waitForCondition(() => errorMessages().length > 0, 'an error shown');
      assert.include(errorMessages().join(' '), 'wtf');
    });

    it('passes a raised error to the dialog when raised during an asynchronous accept callback', async () => {
      let breakWork = (_e: Error) => {};
      let accept = jasmine
        .createSpy('accept')
        .andReturn(new Promise((_resolve, reject) => (breakWork = reject)));
      let request = DialogRequests.init({ dirPath: '/not/home' });
      request.onProgressingAccept(accept);
      build(request);

      fireEvent.click(acceptButton());
      await waitForCondition(() => !!progress(), 'in progress');

      breakWork(new Error('ouch'));

      await waitForCondition(() => errorMessages().length > 0, 'an error shown');
      assert.include(errorMessages().join(' '), 'ouch');
      assert.isNull(progress());
    });

    it('shows a git error, too', async () => {
      let request = DialogRequests.init({ dirPath: __dirname });
      request.onProgressingAccept(async () => {
        throw new GitError('fatal: no', { stdErr: 'fatal: no', code: 128 });
      });
      build(request);

      fireEvent.click(acceptButton());

      await waitForCondition(() => errorMessages().length > 0, 'an error shown');
    });
  });

  describe('specific dialogs', () => {
    it('passes appropriate props to InitDialog', () => {
      let accept = jasmine.createSpy('accept');
      let cancel = jasmine.createSpy('cancel');
      let request = DialogRequests.init({ dirPath: '/some/path' });
      request.onAccept(accept);
      request.onCancel(cancel);
      build(request);

      assert.strictEqual(editors()[0].getText(), '/some/path');

      fireEvent.click(acceptButton());
      assert.deepEqual(accept.mostRecentCall.args, ['/some/path', 'sha1']);

      fireEvent.click(cancelButton());
      assert.isTrue(cancel.wasCalled);
    });

    it('passes appropriate props to CloneDialog', () => {
      let accept = jasmine.createSpy('accept');
      let cancel = jasmine.createSpy('cancel');
      let request = DialogRequests.clone({ sourceURL: 'git@github.com:atom/github.git', destPath: '/some/path' });
      request.onAccept(accept);
      request.onCancel(cancel);
      build(request);

      let [source, destination] = editors();
      assert.strictEqual(source.getText(), 'git@github.com:atom/github.git');
      assert.strictEqual(destination.getText(), '/some/path');

      fireEvent.click(acceptButton());
      assert.deepEqual(accept.mostRecentCall.args, ['git@github.com:atom/github.git', '/some/path']);

      fireEvent.click(cancelButton());
      assert.isTrue(cancel.wasCalled);
    });

    it('starts CloneDialog in the project home when no destination is given', () => {
      atom.config.set('core.projectHome', '/home/me/src');
      build(DialogRequests.clone({}));
      assert.strictEqual(editors()[1].getText(), '/home/me/src');
    });

    it('passes appropriate props to CredentialDialog', () => {
      let accept = jasmine.createSpy('accept');
      let cancel = jasmine.createSpy('cancel');
      let request = DialogRequests.credential({
        prompt: 'who the hell are you',
        includeUsername: true,
        includeRemember: true
      });
      request.onAccept(accept);
      request.onCancel(cancel);
      build(request);

      assert.include(document.querySelector('.github-DialogPrompt')!.textContent!, 'who the hell are you');
      assert.isNotNull(document.querySelector('.github-Dialog .github-Credential-username'));
      assert.isNotNull(document.querySelector('.github-Dialog .github-Credential-remember'));

      fireEvent.click(cancelButton());
      assert.isTrue(cancel.wasCalled);
    });

    it('passes appropriate props to OpenIssueishDialog', () => {
      let accept = jasmine.createSpy('accept');
      let cancel = jasmine.createSpy('cancel');
      let request = DialogRequests.issueish();
      request.onAccept(accept);
      request.onCancel(cancel);
      build(request);

      editors()[0].setText('https://github.com/atom/github/issue/123');
      fireEvent.click(acceptButton());
      assert.deepEqual(accept.mostRecentCall.args, ['https://github.com/atom/github/issue/123']);

      fireEvent.click(cancelButton());
      assert.isTrue(cancel.wasCalled);
    });

    it('passes appropriate props to OpenCommitDialog', () => {
      let accept = jasmine.createSpy('accept');
      let cancel = jasmine.createSpy('cancel');
      let request = DialogRequests.commit();
      request.onAccept(accept);
      request.onCancel(cancel);
      build(request);

      editors()[0].setText('abcd1234');
      fireEvent.click(acceptButton());
      assert.deepEqual(accept.mostRecentCall.args, ['abcd1234']);

      fireEvent.click(cancelButton());
      assert.isTrue(cancel.wasCalled);
    });

    for (let [mode, request, heading] of [
      ['creating', () => DialogRequests.create(), 'Create GitHub repository'],
      ['publishing', () => DialogRequests.publish({ localDir: __dirname }), 'Publish GitHub repository']
    ] as const) {
      it(`passes appropriate props to the CreateDialog when ${mode}`, async () => {
        let cancel = jasmine.createSpy('cancel');
        let req = request();
        req.onCancel(cancel);
        build(req);

        await waitForCondition(() => !!document.querySelector('.github-Dialog .github-Create-header'), 'the dialog');
        assert.include(document.querySelector('.github-Create-header')!.textContent!, heading);

        fireEvent.click(cancelButton());
        assert.isTrue(cancel.wasCalled);
      });
    }
  });
});
