import { TextBuffer, TextEditor } from 'atom';

import AtomTextEditor from '../../lib/atom/atom-text-editor';
import Gutter from '../../lib/atom/gutter';

import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

// Port change: the line-number case attaches the editor and reads its
// rendered gutter, as the original did, through the editor's `ref`.

type GutterWithPriority = { isVisible(): boolean; priority: number };

describe('Gutter', () => {
  beforeEach(() => {
    jasmine.useRealClock();
  });

  it('adds a custom gutter to an editor supplied by prop', async () => {
    let editor = (await atom.workspace.open()) as TextEditor;
    let { unmount } = renderWithPulsar(() => <Gutter editor={editor} name="aaa" priority={10} />);
    let gutter = editor.gutterWithName('aaa') as unknown as GutterWithPriority;
    assert.isNotNull(gutter);
    assert.isTrue(gutter.isVisible());
    assert.strictEqual(gutter.priority, 10);
    unmount();
    assert.isNull(editor.gutterWithName('aaa'));
  });

  it('adds a custom gutter to an editor from a context', () => {
    let editor: TextEditor | undefined;
    renderWithPulsar(() => (
      <AtomTextEditor refModel={(e) => (editor = e)}>
        <Gutter name="bbb" priority={20} />
      </AtomTextEditor>
    ));
    let gutter = editor!.gutterWithName('bbb') as unknown as GutterWithPriority;
    assert.isNotNull(gutter);
    assert.isTrue(gutter.isVisible());
    assert.strictEqual(gutter.priority, 20);
  });

  it('uses a function to derive number labels', async () => {
    let buffer = new TextBuffer({ text: '000\n111\n222\n333\n444\n555\n666\n777\n888\n999\n' });
    let labelFn = ({ bufferRow, screenRow }: { bufferRow: number; screenRow: number }) => `custom ${bufferRow} ${screenRow}`;
    let element: HTMLElement | undefined;
    let { container } = renderWithPulsar(() => (
      <AtomTextEditor buffer={buffer} ref={(e) => (element = e)}>
        <Gutter name="ccc" priority={30} type="line-number" labelFn={labelFn as never} class="yyy" />
      </AtomTextEditor>
    ));
    // Pulsar only draws an attached, sized editor.
    container.style.height = '300px';
    element!.style.height = '300px';
    await waitForCondition(() => element!.querySelectorAll('.yyy .line-number').length === 12, 'the line numbers');
    let lineNumbers = element!.querySelectorAll<HTMLElement>('.yyy .line-number');
    assert.strictEqual(lineNumbers[1].innerText, 'custom 0 0');
    assert.strictEqual(lineNumbers[2].innerText, 'custom 1 1');
    assert.strictEqual(lineNumbers[3].innerText, 'custom 2 2');
  });
});
