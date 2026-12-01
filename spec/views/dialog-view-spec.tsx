import { fireEvent } from '@solidjs/testing-library';
import { ComponentProps, createSignal, Show } from 'solid-js';

import TabGroup from '../../lib/tab-group';
import DialogView from '../../lib/views/dialog-view';
import { TabbableInput } from '../../lib/views/tabbable';
import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: the dialog renders into Pulsar's modal panel, so these find
// its elements in the document, and dispatch the commands on it instead of
// calling the `Command` callbacks. Added: the accept button's disabled
// states, and returning focus when the dialog closes.

describe('DialogView', () => {
  function build(overrides: Partial<ComponentProps<typeof DialogView>> = {}, children = () => <div />) {
    let props = {
      tabGroup: new TabGroup(),
      inProgress: false,
      accept: () => {},
      cancel: () => {},
      ...overrides
    };
    let result = renderWithPulsar(() => <DialogView {...props}>{children()}</DialogView>);
    let dialog = () => document.querySelector<HTMLElement>('.github-Dialog')!;
    let find = <T extends HTMLElement = HTMLElement>(selector: string) => dialog().querySelector<T>(selector);
    return { ...result, dialog, find };
  }

  it('includes common dialog elements', () => {
    let { dialog, find } = build();

    assert.isTrue(atom.workspace.getModalPanels().some((panel) => panel.getItem() instanceof Node && (panel.getItem() as Node).contains(dialog())));
    for (let selector of [
      'main.github-DialogForm',
      'footer.github-DialogFooter',
      '.github-DialogInfo',
      '.github-DialogButtons',
      '.btn.github-Dialog-cancelButton',
      '.btn.btn-primary'
    ]) {
      assert.isNotNull(find(selector), selector);
    }

    assert.isNull(find('header.github-DialogPrompt'));
    assert.isNull(find('.loading-spinner-small'));
    assert.isNull(find('.error-messages'));
  });

  describe('customization', () => {
    it('includes a prompt banner if the prompt prop is provided', () => {
      let { find } = build({ prompt: 'some text' });
      assert.strictEqual(find('header.github-DialogPrompt')!.textContent, 'some text');
    });

    it('inserts custom form contents', () => {
      let { find } = build({}, () => <div class="custom" />);
      assert.isNotNull(find('main .custom'));
    });

    it('displays a spinner and custom message when in progress', () => {
      let { find } = build({ progressMessage: 'crunching numbers', inProgress: true });
      assert.isNotNull(find('.loading-spinner-small'));
      assert.strictEqual(find('.github-DialogProgress-message')!.textContent, 'crunching numbers');
    });

    it('omits the spinner when no progress message is provided', () => {
      let { find } = build({ inProgress: true });
      assert.isNull(find('.loading-spinner-small'));
      assert.isNull(find('.github-DialogProgress-message'));
    });

    it('uses custom classes and label for the accept button', () => {
      let { find } = build({ acceptClassName: 'icon icon-repo-clone', acceptText: 'Engage' });
      let button = find('.btn-primary')!;
      assert.isTrue(button.classList.contains('icon'));
      assert.isTrue(button.classList.contains('icon-repo-clone'));
      assert.strictEqual(button.textContent, 'Engage');
    });
  });

  it('disables the accept button while in progress, or when accepting is not enabled', () => {
    let acceptDisabled = (overrides: Partial<ComponentProps<typeof DialogView>>) => {
      let { find, unmount } = build(overrides);
      let disabled = find<HTMLButtonElement>('.btn-primary')!.disabled;
      unmount();
      return disabled;
    };
    assert.isFalse(acceptDisabled({}));
    assert.isTrue(acceptDisabled({ inProgress: true }));
    assert.isTrue(acceptDisabled({ acceptEnabled: false }));
  });

  it('displays an error with a friendly explanation', () => {
    let error = Object.assign(new Error('unfriendly'), { userMessage: 'friendly' });
    let { find } = build({ error: error as never });
    assert.strictEqual(find('.error-messages li')!.textContent, 'friendly');
  });

  it('falls back to presenting the regular error message', () => {
    let { find } = build({ error: new Error('other') as never });
    assert.strictEqual(find('.error-messages li')!.textContent, 'other');
  });

  it('calls the accept callback on a core:confirm event', () => {
    let accept = jasmine.createSpy('accept');
    let { dialog } = build({ accept });
    atom.commands.dispatch(dialog(), 'core:confirm');
    assert.isTrue(accept.wasCalled);
  });

  it('calls the accept callback on an accept button click', () => {
    let accept = jasmine.createSpy('accept');
    let { find } = build({ accept });
    fireEvent.click(find('.btn-primary')!);
    assert.isTrue(accept.wasCalled);
  });

  it('calls the cancel callback on a core:cancel event', () => {
    let cancel = jasmine.createSpy('cancel');
    let { dialog } = build({ cancel });
    atom.commands.dispatch(dialog(), 'core:cancel');
    assert.isTrue(cancel.wasCalled);
  });

  it('calls the cancel callback on a cancel button click', () => {
    let cancel = jasmine.createSpy('cancel');
    let { find } = build({ cancel });
    fireEvent.click(find('.github-Dialog-cancelButton')!);
    assert.isTrue(cancel.wasCalled);
  });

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
