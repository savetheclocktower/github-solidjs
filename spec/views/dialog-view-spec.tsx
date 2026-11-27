import { createSignal, Show } from 'solid-js';

import TabGroup from '../../lib/tab-group';
import DialogView from '../../lib/views/dialog-view';
import { TabbableInput } from '../../lib/views/tabbable';
import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

describe('DialogView', () => {
  describe('focus', () => {
    let setOpen: (open: boolean) => void;
    let showOpener: (show: boolean) => void;
    let opener: () => HTMLButtonElement | null;

    beforeEach(() => {
      let [open, _setOpen] = createSignal(false);
      let [openerShown, _showOpener] = createSignal(true);
      setOpen = _setOpen;
      showOpener = _showOpener;

      let { container } = renderWithPulsar(() => (
        <>
          <Show when={openerShown()}>
            <button class="spec-Opener">open</button>
          </Show>
          <Show when={open()}>
            {(() => {
              let tabGroup = new TabGroup();
              return (
                <DialogView
                  tabGroup={tabGroup}
                  inProgress={false}
                  accept={() => setOpen(false)}
                  cancel={() => setOpen(false)}
                >
                  <TabbableInput tabGroup={tabGroup} autofocus class="spec-Field" />
                </DialogView>
              );
            })()}
          </Show>
        </>
      ));
      opener = () => container.querySelector('.spec-Opener');
    });

    let field = () => document.querySelector<HTMLInputElement>('.github-Dialog .spec-Field');

    /** Opens the dialog from the opener, and waits for it to take focus. */
    let openDialog = async () => {
      opener()!.focus();
      setOpen(true);
      // Simulates a dialog that focuses its first field once it renders.
      await waitForCondition(() => !!field());
      field()!.focus();
      assert.strictEqual(document.activeElement, field());
    };

    it('returns focus to where it was when the dialog is cancelled', async () => {
      await openDialog();

      atom.commands.dispatch(field()!, 'core:cancel');

      assert.isNull(field());
      assert.strictEqual(document.activeElement, opener());
    });

    it('returns focus to where it was when the dialog is accepted', async () => {
      await openDialog();

      setOpen(false); // As the accept button does.

      assert.strictEqual(document.activeElement, opener());
    });

    it('leaves focus alone if the element that had it is gone', async () => {
      await openDialog();
      showOpener(false);

      setOpen(false);

      assert.isNull(opener());
      assert.notStrictEqual(document.activeElement, field());
    });
  });
});
