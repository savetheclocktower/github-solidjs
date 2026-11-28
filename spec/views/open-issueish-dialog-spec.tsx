import { TextEditorElement } from 'atom';
import { fireEvent } from '@solidjs/testing-library';

import IssueishDetailItem from '../../lib/items/issueish-detail-item';
import OpenIssueishDialog, { openIssueishItem } from '../../lib/views/open-issueish-dialog';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: the request is a plain stub, and state is read from the
// rendered dialog (in the workspace's modal panel, so query `document`).
// `openIssueishItem` takes `(url, workdir, workspace)`.

describe('OpenIssueishDialog', () => {
  function request() {
    return { getParams: () => ({}), accept: jasmine.createSpy('accept'), cancel: jasmine.createSpy('cancel') };
  }

  let urlEditor = () =>
    document.querySelector<TextEditorElement>('.github-Dialog .github-OpenIssueish-url')!.getModel?.() ??
    document.querySelector<TextEditorElement>('.github-Dialog atom-text-editor')!.getModel();
  let acceptButton = () => document.querySelector<HTMLButtonElement>('.github-Dialog-acceptButton')!;

  describe('open button enablement', () => {
    it('disables the open button with no issue url', () => {
      renderWithPulsar(() => <OpenIssueishDialog request={request()} />);
      urlEditor().setText('');
      assert.isTrue(acceptButton().disabled);
    });

    it('enables the open button when issue url box is populated', () => {
      renderWithPulsar(() => <OpenIssueishDialog request={request()} />);
      urlEditor().setText('https://github.com/atom/github/pull/1807');
      assert.isFalse(acceptButton().disabled);
    });
  });

  it('calls the acceptance callback with the entered URL', () => {
    let req = request();
    renderWithPulsar(() => <OpenIssueishDialog request={req} />);
    urlEditor().setText('https://github.com/atom/github/pull/1807');

    fireEvent.click(acceptButton());

    assert.deepEqual(req.accept.mostRecentCall.args, ['https://github.com/atom/github/pull/1807']);
  });

  it('calls the cancellation callback', () => {
    let req = request();
    renderWithPulsar(() => <OpenIssueishDialog request={req} />);
    fireEvent.click(document.querySelector('.github-Dialog-cancelButton')!);
    assert.isTrue(req.cancel.wasCalled);
  });

  describe('openIssueishItem', () => {
    it('opens an item for a valid issue URL', async () => {
      let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve('item') as never);
      assert.strictEqual(
        await openIssueishItem('https://github.com/atom/github/issues/2203', __dirname, atom.workspace),
        'item' as never
      );
      assert.strictEqual(
        open.mostRecentCall.args[0],
        IssueishDetailItem.buildURI({ host: 'github.com', owner: 'atom', repo: 'github', number: 2203, workdir: __dirname })
      );
    });

    it('opens an item for a valid PR URL', async () => {
      let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve('item') as never);
      assert.strictEqual(
        await openIssueishItem('https://github.com/smashwilson/az-coordinator/pull/10', __dirname, atom.workspace),
        'item' as never
      );
      assert.strictEqual(
        open.mostRecentCall.args[0],
        IssueishDetailItem.buildURI({
          host: 'github.com',
          owner: 'smashwilson',
          repo: 'az-coordinator',
          number: 10,
          workdir: __dirname
        })
      );
    });

    it('rejects with an error for an invalid URL', async () => {
      jasmine.useRealClock();
      await assert.isRejected(
        openIssueishItem('https://azurefire.net/not-an-issue', __dirname, atom.workspace),
        'Not a valid issue or pull request URL'
      );
    });
  });
});
