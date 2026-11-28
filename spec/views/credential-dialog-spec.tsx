import { fireEvent } from '@solidjs/testing-library';

import CredentialDialog from '../../lib/views/credential-dialog';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: the request is a plain stub; fields are filled the way typing
// fills them (an `input` event per change); state is read from the rendered
// dialog, which is in the workspace's modal panel (query `document`).

describe('CredentialDialog', () => {
  function request(params: Record<string, unknown> = {}) {
    return { getParams: () => params, accept: jasmine.createSpy('accept'), cancel: jasmine.createSpy('cancel') };
  }

  let find = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(`.github-Dialog ${selector}`);
  let type = (selector: string, text: string) => {
    let input = find<HTMLInputElement>(selector)!;
    input.value = text;
    fireEvent.input(input);
  };
  let acceptButton = () => document.querySelector<HTMLButtonElement>('.github-Dialog-acceptButton')!;

  describe('accept', () => {
    it('reports the current username and password', () => {
      let req = request({ includeUsername: true });
      renderWithPulsar(() => <CredentialDialog request={req} />);

      type('.github-Credential-username', 'someone');
      type('.github-Credential-password', 'letmein');
      fireEvent.click(acceptButton());

      assert.deepEqual(req.accept.mostRecentCall.args, [{ username: 'someone', password: 'letmein' }]);
    });

    it('omits the username if includeUsername is false', () => {
      let req = request({ includeUsername: false });
      renderWithPulsar(() => <CredentialDialog request={req} />);

      assert.isNull(find('.github-Credential-username'));
      type('.github-Credential-password', 'twowordsuppercase');
      fireEvent.click(acceptButton());

      assert.deepEqual(req.accept.mostRecentCall.args, [{ password: 'twowordsuppercase' }]);
    });

    it('accepts what was typed when confirming from the keyboard', () => {
      let req = request({ includeUsername: true });
      renderWithPulsar(() => <CredentialDialog request={req} />);

      type('.github-Credential-username', 'someone');
      type('.github-Credential-password', 'letmein');
      atom.commands.dispatch(find('.github-Credential-password')!, 'core:confirm');

      assert.deepEqual(req.accept.mostRecentCall?.args, [{ username: 'someone', password: 'letmein' }]);
    });

    it('includes a "remember me" checkbox', () => {
      let req = request({ includeUsername: true, includeRemember: true });
      renderWithPulsar(() => <CredentialDialog request={req} />);

      let rememberBox = find<HTMLInputElement>('.github-Credential-remember')!;
      assert.isNotNull(rememberBox);
      fireEvent.click(rememberBox);

      type('.github-Credential-username', 'someone');
      type('.github-Credential-password', 'letmein');
      fireEvent.click(acceptButton());

      assert.deepEqual(req.accept.mostRecentCall.args, [{ username: 'someone', password: 'letmein', remember: true }]);
    });

    it('omits the "remember me" checkbox', () => {
      renderWithPulsar(() => <CredentialDialog request={request({ includeRemember: false })} />);
      assert.isNull(find('.github-Credential-remember'));
    });
  });

  it('calls the cancel callback', () => {
    let req = request();
    renderWithPulsar(() => <CredentialDialog request={req} />);
    fireEvent.click(document.querySelector('.github-Dialog-cancelButton')!);
    assert.isTrue(req.cancel.wasCalled);
  });

  describe('show password', () => {
    it('sets the passwords input type to "text" on the first click', () => {
      renderWithPulsar(() => <CredentialDialog request={request()} />);
      fireEvent.click(find('.github-Credential-visibility')!);
      assert.strictEqual(find<HTMLInputElement>('.github-Credential-password')!.type, 'text');
    });

    it('sets the passwords input type back to "password" on the second click', () => {
      renderWithPulsar(() => <CredentialDialog request={request()} />);
      fireEvent.click(find('.github-Credential-visibility')!);
      fireEvent.click(find('.github-Credential-visibility')!);
      assert.strictEqual(find<HTMLInputElement>('.github-Credential-password')!.type, 'password');
    });
  });

  describe('sign in button enablement', () => {
    it('is always enabled when includeUsername is false', () => {
      renderWithPulsar(() => <CredentialDialog request={request({ includeUsername: false })} />);
      assert.isFalse(acceptButton().disabled);
    });

    it('is disabled if includeUsername is true and the username is empty', () => {
      renderWithPulsar(() => <CredentialDialog request={request({ includeUsername: true })} />);
      assert.isTrue(acceptButton().disabled);
    });

    it('is enabled if includeUsername is true and the username is populated', () => {
      renderWithPulsar(() => <CredentialDialog request={request({ includeUsername: true })} />);
      type('.github-Credential-username', 'nonempty');
      assert.isFalse(acceptButton().disabled);
    });
  });
});
