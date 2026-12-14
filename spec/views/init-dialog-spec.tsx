import { TextEditorElement } from 'atom';
import { fireEvent } from '@solidjs/testing-library';
import path from 'path';

import InitDialog from '../../lib/views/init-dialog';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: the request is a plain stub (as in the other dialog specs),
// and the dialog's state is read from its rendered editor and buttons. The
// dialog renders into the workspace's modal panel, so query `document`.

describe('InitDialog', () => {
  function request(params: Record<string, string> = { dirPath: __dirname }) {
    return {
      getParams: () => params,
      accept: jasmine.createSpy('accept'),
      cancel: jasmine.createSpy('cancel')
    };
  }

  let editor = () => document.querySelector<TextEditorElement>('.github-Dialog atom-text-editor')!.getModel();
  let acceptButton = () => document.querySelector<HTMLButtonElement>('.github-Dialog-acceptButton')!;
  let cancelButton = () => document.querySelector<HTMLButtonElement>('.github-Dialog-cancelButton')!;

  it('defaults the destination directory to the dirPath parameter', () => {
    renderWithPulsar(() => <InitDialog request={request({ dirPath: path.join('/home/me/src') })} />);
    assert.strictEqual(editor().getText(), path.join('/home/me/src'));
  });

  it('disables the initialize button when the project path is empty', () => {
    renderWithPulsar(() => <InitDialog request={request()} />);

    assert.isFalse(acceptButton().disabled);
    editor().setText('');
    assert.isTrue(acceptButton().disabled);
    editor().setText('/some/path');
    assert.isFalse(acceptButton().disabled);
  });

  it('calls the request accept method with the chosen path', () => {
    let req = request();
    renderWithPulsar(() => <InitDialog request={req} />);
    editor().setText('/some/path');

    fireEvent.click(acceptButton());

    assert.isTrue(req.accept.wasCalled);
    assert.deepEqual(req.accept.mostRecentCall.args, ['/some/path', 'sha1']);
  });

  describe('the hash algorithm', () => {
    let radio = (value: string) =>
      document.querySelector<HTMLInputElement>(`.github-Init-objectFormat input[value="${value}"]`)!;

    it('preselects the defaultObjectFormat parameter', () => {
      renderWithPulsar(() => <InitDialog request={request({ dirPath: __dirname, defaultObjectFormat: 'sha256' })} />);

      assert.isTrue(radio('sha256').checked);
      assert.isFalse(radio('sha1').checked);
    });

    it('preselects SHA-1 when the parameter is missing or unrecognized', () => {
      renderWithPulsar(() => <InitDialog request={request({ dirPath: __dirname, defaultObjectFormat: 'md5' })} />);

      assert.isTrue(radio('sha1').checked);
      assert.isFalse(radio('sha256').checked);
    });

    it('passes the chosen hash algorithm to accept', () => {
      let req = request();
      renderWithPulsar(() => <InitDialog request={req} />);
      editor().setText('/some/path');

      fireEvent.click(radio('sha256'));
      fireEvent.click(acceptButton());

      assert.deepEqual(req.accept.mostRecentCall.args, ['/some/path', 'sha256']);
    });
  });

  it('no-ops the accept callback with a blank chosen path', () => {
    let req = request({});
    renderWithPulsar(() => <InitDialog request={req} />);
    editor().setText('');

    // The button is disabled, so accept the way the keyboard would.
    atom.commands.dispatch(document.querySelector('.github-Dialog')!, 'core:confirm');

    assert.isFalse(req.accept.wasCalled);
  });

  it('accepts once per click even when another copy of Solid delegates clicks', () => {
    // Stand-in for another package's copy of Solid: its delegated click
    // listener on `document` calls `$$click` on whatever was clicked. (See
    // `lib/solid-setup.ts`.)
    const foreignSolidListener = (event: Event) => {
      const target = event.target as { $$click?: (e: Event) => void } | null;
      target?.$$click?.(event);
    };
    document.addEventListener('click', foreignSolidListener);

    try {
      const req = request();
      renderWithPulsar(() => <InitDialog request={req} />);
      editor().setText('/some/path');

      assert.isUndefined((acceptButton() as unknown as { $$click?: unknown }).$$click);
      fireEvent.click(acceptButton());
      assert.strictEqual(req.accept.callCount, 1);
    } finally {
      document.removeEventListener('click', foreignSolidListener);
    }
  });

  it('calls the request cancel callback', () => {
    let req = request();
    renderWithPulsar(() => <InitDialog request={req} />);

    fireEvent.click(cancelButton());

    assert.isTrue(req.cancel.wasCalled);
  });
});
