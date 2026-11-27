import Commands, { Command } from '../../../lib/atom/commands';
import Select from '../../../lib/atom/ui/select';
import { assert } from '../../helpers';
import { renderWithPulsar } from '../../render';

describe('Select', () => {
  let cancel: jasmine.Spy;
  let container: HTMLElement;

  beforeEach(() => {
    cancel = jasmine.createSpy('core:cancel');
    // Stands in for a dialog, which handles `core:cancel` from its fields.
    ({ container } = renderWithPulsar(() => (
      <div class="spec-Dialog">
        <Commands target=".spec-Dialog">
          <Command command="core:cancel" callback={cancel} />
        </Commands>
        <Select options={['apple', 'banana', 'cherry']} />
      </div>
    )));
  });

  let input = () => container.querySelector<HTMLInputElement>('.solid-select-input')!;
  let listIsOpen = () => !!container.querySelector('.solid-select-list');
  let type = (text: string) => {
    input().value = text;
    input().dispatchEvent(new InputEvent('input', { bubbles: true }));
  };
  let press = (key: string) =>
    input().dispatchEvent(
      new KeyboardEvent('keydown', { key, code: key, bubbles: true, cancelable: true })
    );

  it('closes an open list with Escape, without cancelling', () => {
    input().focus();
    type('an');
    assert.isTrue(listIsOpen());

    press('Escape');

    assert.isFalse(listIsOpen());
    assert.isFalse(cancel.wasCalled);
    assert.strictEqual(document.activeElement, input());
  });

  it('cancels with Escape when the list is closed, keeping focus', () => {
    input().focus();
    assert.isFalse(listIsOpen());

    press('Escape');

    assert.equal(cancel.callCount, 1);
    assert.strictEqual(document.activeElement, input());
  });

  it('closes the list on the first Escape and cancels on the second', () => {
    input().focus();
    type('an');

    press('Escape');
    assert.isFalse(cancel.wasCalled);
    press('Escape');
    assert.equal(cancel.callCount, 1);
  });

  it('leaves its other keys to solid-select', () => {
    input().focus();
    // A plain array of options isn't filtered; typing just opens the list.
    type('a');
    press('ArrowDown');
    press('Enter');
    assert.isFalse(listIsOpen());
    assert.match(
      container.querySelector('.solid-select-single-value')!.textContent!,
      /banana/
    );
  });
});
