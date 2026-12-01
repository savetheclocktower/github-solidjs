import { TextBuffer, TextEditor } from 'atom';
import { fireEvent } from '@solidjs/testing-library';
import { ComponentProps } from 'solid-js';

import GitIdentityView from '../../lib/views/git-identity-view';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof GitIdentityView>;

describe('GitIdentityView', () => {
  function build(overrides: Partial<Props> = {}) {
    let props: Props = {
      usernameBuffer: new TextBuffer(),
      emailBuffer: new TextBuffer(),
      canWriteLocal: true,
      setLocal: () => {},
      setGlobal: () => {},
      close: () => {},
      ...overrides
    };
    let result = renderWithPulsar(() => <GitIdentityView {...props} />);
    let editor = (placeholderText: string) =>
      Array.from(result.container.querySelectorAll('atom-text-editor'))
        .map((el) => (el as unknown as { getModel(): TextEditor }).getModel())
        .find((model) => model.getPlaceholderText() === placeholderText);
    let button = (pattern: RegExp) =>
      Array.from(result.container.querySelectorAll<HTMLButtonElement>('.btn')).find((b) =>
        pattern.test(b.textContent!)
      )!;
    return { ...result, editor, button };
  }

  it('displays buffers for username and email entry', () => {
    let usernameBuffer = new TextBuffer();
    let emailBuffer = new TextBuffer();
    let { editor } = build({ usernameBuffer, emailBuffer });

    assert.strictEqual(editor('name')!.getBuffer(), usernameBuffer);
    assert.strictEqual(editor('email address')!.getBuffer(), emailBuffer);
    assert.isTrue((editor('name') as any).isMini());
  });

  it('disables the local repo button when canWriteLocal is false', () => {
    let { button } = build({ canWriteLocal: false });
    assert.isTrue(button(/this repository/).disabled);
    assert.isFalse(button(/all repositories/).disabled);
  });

  it('triggers a callback when "Use for this repository" is clicked', () => {
    let setLocal = jasmine.createSpy('setLocal');
    let { button } = build({ setLocal });
    fireEvent.click(button(/this repository/));
    assert.isTrue(setLocal.wasCalled);
  });

  it('triggers a callback when "Use for all repositories" is clicked', () => {
    let setGlobal = jasmine.createSpy('setGlobal');
    let { button } = build({ setGlobal });
    fireEvent.click(button(/all repositories/));
    assert.isTrue(setGlobal.wasCalled);
  });

  it('triggers a callback when "Cancel" is clicked', () => {
    let close = jasmine.createSpy('close');
    let { button } = build({
      usernameBuffer: new TextBuffer({ text: 'Me' }),
      emailBuffer: new TextBuffer({ text: 'me@email.com' }),
      close
    });
    fireEvent.click(button(/Cancel/));
    assert.isTrue(close.wasCalled);
  });
});
