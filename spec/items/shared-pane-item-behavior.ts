import { TextEditor } from 'atom';

import BasePaneItem from '../../lib/atom/base-pane-item';

import { assert } from '../helpers';

/**
 * Cases every diff pane item shares, since the behavior lives in
 * `BasePaneItem`. (The original package repeated them in each item's spec.)
 *
 * The original reported the embedded editor through a `RefHolder` that the
 * container filled in; here the view calls `item.didEmbedTextEditor`, so the
 * specs call it directly.
 */
export function itBehavesLikeABasePaneItem(buildItem: () => BasePaneItem) {
  it('terminates pending state', () => {
    let item = buildItem();
    let callback = jasmine.createSpy('callback');
    let sub = item.onDidTerminatePendingState(callback);

    assert.strictEqual(callback.callCount, 0);
    item.terminatePendingState();
    assert.strictEqual(callback.callCount, 1);
    item.terminatePendingState();
    assert.strictEqual(callback.callCount, 1);

    sub.dispose();
  });

  it('may be destroyed once', () => {
    let item = buildItem();
    let callback = jasmine.createSpy('callback');
    let sub = item.onDidDestroy(callback);

    assert.strictEqual(callback.callCount, 0);
    item.destroy();
    assert.strictEqual(callback.callCount, 1);
    item.destroy();
    assert.strictEqual(callback.callCount, 1);

    sub.dispose();
  });

  describe('observeEmbeddedTextEditor() to interoperate with find-and-replace', () => {
    let alive = () => ({ isAlive: () => true }) as unknown as TextEditor;
    let dead = () => ({ isAlive: () => false }) as unknown as TextEditor;

    it('calls its callback immediately if an editor is present and alive', () => {
      let item = buildItem();
      let editor = alive();
      item.didEmbedTextEditor(editor);

      let callback = jasmine.createSpy('callback');
      let sub = item.observeEmbeddedTextEditor(callback);
      assert.isTrue(callback.wasCalled);
      assert.strictEqual(callback.mostRecentCall.args[0], editor);
      sub.dispose();
    });

    it('does not call its callback if an editor is present but destroyed', () => {
      let item = buildItem();
      item.didEmbedTextEditor(dead());

      let callback = jasmine.createSpy('callback');
      let sub = item.observeEmbeddedTextEditor(callback);
      assert.isFalse(callback.wasCalled);
      sub.dispose();
    });

    it('calls its callback later if the editor changes', () => {
      let item = buildItem();
      let callback = jasmine.createSpy('callback');
      let sub = item.observeEmbeddedTextEditor(callback);

      let editor = alive();
      item.didEmbedTextEditor(editor);
      assert.isTrue(callback.wasCalled);
      assert.strictEqual(callback.mostRecentCall.args[0], editor);
      sub.dispose();
    });

    it('does not call its callback after its editor is destroyed', () => {
      let item = buildItem();
      let callback = jasmine.createSpy('callback');
      let sub = item.observeEmbeddedTextEditor(callback);

      item.didEmbedTextEditor(dead());
      assert.isFalse(callback.wasCalled);
      sub.dispose();
    });
  });
}
