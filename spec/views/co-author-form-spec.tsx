import { fireEvent } from '@solidjs/testing-library';
import { ComponentProps } from 'solid-js';

import Author from '../../lib/models/author';
import CoAuthorForm from '../../lib/views/co-author-form';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof CoAuthorForm>;

// Port changes: fields are filled the way typing fills them (an `input` event
// per change), rather than React's synthetic `change`.

describe('CoAuthorForm', () => {
  let didSubmit: jasmine.Spy;
  let didCancel: jasmine.Spy;

  beforeEach(() => {
    didSubmit = jasmine.createSpy('didSubmit');
    didCancel = jasmine.createSpy('didCancel');
  });

  function build(overrides: Partial<Props> = {}) {
    let result = renderWithPulsar(() => <CoAuthorForm onSubmit={didSubmit} onCancel={didCancel} {...overrides} />);
    let find = <T extends HTMLElement = HTMLElement>(selector: string) => result.container.querySelector<T>(selector)!;
    let type = (selector: string, text: string) => {
      let input = find<HTMLInputElement>(selector);
      input.value = text;
      fireEvent.input(input);
    };
    return { ...result, find, type };
  }

  describe('initial component state', () => {
    it('name prop is in name input field if supplied', () => {
      let { find } = build({ name: 'Original Name' });
      assert.strictEqual(find<HTMLInputElement>('.github-CoAuthorForm-name').value, 'Original Name');
    });
  });

  describe('submit', () => {
    it('submits current co author name and email when form contains valid input', () => {
      let { find, type } = build();
      type('.github-CoAuthorForm-name', 'Coauthor Name');
      type('.github-CoAuthorForm-email', 'foo@bar.com');

      fireEvent.click(find('.btn-primary'));

      assert.isTrue(didSubmit.wasCalled);
      assert.deepEqual(didSubmit.mostRecentCall.args[0], new Author('foo@bar.com', 'Coauthor Name'));
    });

    it('submits with core:confirm right after typing', () => {
      let { find, type } = build();
      type('.github-CoAuthorForm-name', 'Coauthor Name');
      type('.github-CoAuthorForm-email', 'foo@bar.com');

      atom.commands.dispatch(find('.github-CoAuthorForm-email'), 'core:confirm');

      assert.isTrue(didSubmit.wasCalled);
    });

    it('submit button is initially disabled', () => {
      let { find } = build();
      let submitButton = find<HTMLButtonElement>('.btn-primary');
      assert.isTrue(submitButton.disabled);
      fireEvent.click(submitButton);
      assert.isFalse(didSubmit.wasCalled);
    });

    it('submit button is disabled when form contains invalid input', () => {
      let { find, type } = build();
      type('.github-CoAuthorForm-name', 'Coauthor Name');
      type('.github-CoAuthorForm-email', 'foobar.com');

      let submitButton = find<HTMLButtonElement>('.btn-primary');
      assert.isTrue(submitButton.disabled);
      // And confirming from the keyboard doesn't get around it.
      atom.commands.dispatch(find('.github-CoAuthorForm'), 'core:confirm');
      assert.isFalse(didSubmit.wasCalled);
    });
  });

  describe('cancel', () => {
    it('calls cancel prop when cancel is clicked', () => {
      let { find } = build();
      fireEvent.click(find('.github-CancelButton'));
      assert.isTrue(didCancel.wasCalled);
    });

    it('calls cancel prop when `core:cancel` is triggered', () => {
      let { find } = build();
      atom.commands.dispatch(find('.github-CoAuthorForm'), 'core:cancel');
      assert.isTrue(didCancel.wasCalled);
    });
  });
});
