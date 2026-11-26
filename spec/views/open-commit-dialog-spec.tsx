import { fireEvent, screen } from '@solidjs/testing-library';
import type { TextEditorElement } from 'atom';

import { GitError } from '../../lib/git-shell-out-strategy';
import OpenCommitDialog from '../../lib/views/open-commit-dialog';
import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

describe('OpenCommitDialog', () => {
  let request: {
    getParams: () => object;
    accept: jasmine.Spy;
    cancel: jasmine.Spy;
  };

  beforeEach(() => {
    request = {
      getParams: () => ({}),
      accept: jasmine.createSpy('accept'),
      cancel: jasmine.createSpy('cancel')
    };
  });

  // The dialog renders into the workspace's modal panel, so query the whole
  // document (`screen`) rather than `render`'s container.
  let acceptButton = () =>
    screen.getByRole('button', { name: 'Open commit' }) as HTMLButtonElement;
  let refField = () =>
    document.querySelector<TextEditorElement>(
      '.github-Dialog atom-text-editor'
    )!;

  it('disables "Open commit" until a ref is entered', () => {
    renderWithPulsar(() => <OpenCommitDialog request={request} />);
    assert.isTrue(acceptButton().disabled);

    refField().getModel().setText('abc1234');
    assert.isFalse(acceptButton().disabled);

    refField().getModel().setText('');
    assert.isTrue(acceptButton().disabled);
  });

  it('accepts with the entered ref', () => {
    renderWithPulsar(() => <OpenCommitDialog request={request} />);
    refField().getModel().setText('abc1234');

    fireEvent.click(acceptButton());

    expect(request.accept.callCount).toBe(1);
    expect(request.accept).toHaveBeenCalledWith('abc1234');
  });

  it('does not accept while the ref is empty', () => {
    renderWithPulsar(() => <OpenCommitDialog request={request} />);

    fireEvent.click(acceptButton());

    expect(request.accept).not.toHaveBeenCalled();
  });

  it('cancels', () => {
    renderWithPulsar(() => <OpenCommitDialog request={request} />);

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(request.cancel.callCount).toBe(1);
    expect(request.accept).not.toHaveBeenCalled();
  });

  it('focuses the ref field when it opens', async () => {
    renderWithPulsar(() => <OpenCommitDialog request={request} />);

    // Autofocus waits a frame for the field to attach (see `TabGroup`).
    await waitForCondition(
      () => refField().contains(document.activeElement),
      'the ref field to have focus',
      2000
    );
  });

  it('shows the error from a failed attempt', () => {
    let error = new GitError('git cat-file failed', {});
    error.userMessage = 'There is no commit associated with that reference.';
    renderWithPulsar(() => (
      <OpenCommitDialog request={request} error={error} />
    ));

    assert.isTrue(
      !!screen.getByText('There is no commit associated with that reference.')
    );
  });
});
