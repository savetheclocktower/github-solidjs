import { TextBuffer, TextEditorElement } from 'atom';
import { fireEvent } from '@solidjs/testing-library';
import { ComponentProps } from 'solid-js';

import TabGroup from '../../lib/tab-group';
import DirectorySelect from '../../lib/views/directory-select';

import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof DirectorySelect>;

// Port changes: read from the rendered editor and button rather than the
// children's props; the button is clicked rather than its `onClick` called.

describe('DirectorySelect', () => {
  function build(overrides: Partial<Props> = {}) {
    let props: Props = {
      buffer: new TextBuffer(),
      showOpenDialog: () => Promise.resolve({ canceled: true, filePaths: [] }),
      tabGroup: new TabGroup(),
      ...overrides
    };
    let result = renderWithPulsar(() => <DirectorySelect {...props} />);
    let editor = () =>
      result.container.querySelector<TextEditorElement>('atom-text-editor.github-DirectorySelect-destinationPath, .github-DirectorySelect-destinationPath atom-text-editor')!;
    let button = () => result.container.querySelector<HTMLButtonElement>('.btn.icon-file-directory')!;
    return { ...result, editor, button };
  }

  it('renders an editor for the destination path', () => {
    let buffer = new TextBuffer();
    let { editor } = build({ buffer });
    assert.strictEqual(editor().getModel().getBuffer(), buffer);
  });

  it('disables both controls', () => {
    let { editor, button } = build({ disabled: true });
    assert.isTrue(editor().getModel().isReadOnly());
    assert.isTrue(button().disabled);
  });

  describe('clicking the directory button', () => {
    it('populates the destination path buffer on accept', async () => {
      let showOpenDialog = jasmine
        .createSpy('showOpenDialog')
        .andReturn(Promise.resolve({ canceled: false, filePaths: ['/some/directory/path'] }));
      let buffer = new TextBuffer({ text: '/original' });
      let { button } = build({ showOpenDialog, buffer });

      fireEvent.click(button());

      await waitForCondition(() => buffer.getText() === '/some/directory/path', 'path chosen');
      assert.strictEqual(showOpenDialog.mostRecentCall.args[1].defaultPath, '/original');
    });

    it('leaves the destination path buffer unmodified on cancel', async () => {
      let showOpenDialog = jasmine
        .createSpy('showOpenDialog')
        .andReturn(Promise.resolve({ canceled: true, filePaths: [] }));
      let buffer = new TextBuffer({ text: '/original' });
      let { button } = build({ showOpenDialog, buffer });

      fireEvent.click(button());
      await waitForCondition(() => showOpenDialog.wasCalled, 'dialog shown');
      await Promise.resolve();

      assert.strictEqual(buffer.getText(), '/original');
    });
  });
});
