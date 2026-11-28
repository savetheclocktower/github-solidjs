import { TextEditor, TextEditorElement } from 'atom';
import { fireEvent } from '@solidjs/testing-library';
import path from 'path';

import CloneDialog from '../../lib/views/clone-dialog';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: the request is a plain stub, the project home comes from the
// `core.projectHome` setting, and state is read from the rendered dialog.

describe('CloneDialog', () => {
  function request() {
    return { getParams: () => ({}), accept: jasmine.createSpy('accept'), cancel: jasmine.createSpy('cancel') };
  }

  let editor = (cls: string) =>
    document.querySelector<TextEditorElement>(`.github-Dialog ${cls}`)?.getModel?.() as TextEditor | undefined ??
    document.querySelector<TextEditorElement>(`.github-Dialog ${cls} atom-text-editor`)!.getModel();
  let source = () => editor('.github-Clone-sourceURL');
  let destination = () => editor('.github-Clone-destinationPath');
  let acceptButton = () => document.querySelector<HTMLButtonElement>('.github-Dialog-acceptButton')!;

  beforeEach(() => {
    atom.config.set('core.projectHome', path.join('/home/me/src'));
  });

  describe('entering a remote URL', () => {
    it("updates the project path automatically if it hasn't been modified", () => {
      renderWithPulsar(() => <CloneDialog request={request()} />);

      source().setText('git@github.com:atom/github.git');
      assert.strictEqual(destination().getText(), path.join('/home/me/src/github'));

      source().setText('https://github.com/smashwilson/slack-emojinator.git');
      assert.strictEqual(destination().getText(), path.join('/home/me/src/slack-emojinator'));
    });

    it("doesn't update the project path if the source URL has no pathname", () => {
      renderWithPulsar(() => <CloneDialog request={request()} />);
      source().setText('https://github.com');
      assert.strictEqual(destination().getText(), path.join('/home/me/src'));
    });

    it("doesn't update the project path if it has been modified", () => {
      renderWithPulsar(() => <CloneDialog request={request()} />);
      destination().setText(path.join('/somewhere/else'));
      source().setText('git@github.com:atom/github.git');
      assert.strictEqual(destination().getText(), path.join('/somewhere/else'));
    });
  });

  describe('clone button enablement', () => {
    it('disables the clone button with no remote URL', () => {
      renderWithPulsar(() => <CloneDialog request={request()} />);
      destination().setText(path.join('/some/where'));
      source().setText('');
      assert.isTrue(acceptButton().disabled);
    });

    it('disables the clone button with no project path', () => {
      renderWithPulsar(() => <CloneDialog request={request()} />);
      source().setText('git@github.com:atom/github.git');
      destination().setText('');
      assert.isTrue(acceptButton().disabled);
    });

    it('enables the clone button when both text boxes are populated', () => {
      renderWithPulsar(() => <CloneDialog request={request()} />);
      destination().setText(path.join('/some/where'));
      source().setText('git@github.com:atom/github.git');
      assert.isFalse(acceptButton().disabled);
    });
  });

  it('calls the acceptance callback', () => {
    let req = request();
    renderWithPulsar(() => <CloneDialog request={req} />);
    destination().setText(path.join('/some/where'));
    source().setText('git@github.com:atom/github.git');

    fireEvent.click(acceptButton());

    assert.deepEqual(req.accept.mostRecentCall.args, ['git@github.com:atom/github.git', path.join('/some/where')]);
  });

  it('does nothing from the acceptance callback if either text field is empty', () => {
    let req = request();
    renderWithPulsar(() => <CloneDialog request={req} />);
    // The button is disabled, so accept the way the keyboard would.
    atom.commands.dispatch(document.querySelector('.github-Dialog')!, 'core:confirm');
    assert.isFalse(req.accept.wasCalled);
  });

  it('calls the cancellation callback', () => {
    let req = request();
    renderWithPulsar(() => <CloneDialog request={req} />);
    fireEvent.click(document.querySelector('.github-Dialog-cancelButton')!);
    assert.isTrue(req.cancel.wasCalled);
  });

  describe('in progress', () => {
    it('disables the text editors and buttons', () => {
      renderWithPulsar(() => <CloneDialog request={request()} inProgress={true} />);
      assert.isTrue(source().isReadOnly());
      assert.isTrue(destination().isReadOnly());
    });
  });
});
