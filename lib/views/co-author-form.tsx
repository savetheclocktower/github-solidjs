import {
  createEffect,
  createMemo,
  createSignal,
  JSX,
  mergeProps,
  onMount
} from 'solid-js';

import Commands, { Command } from '../atom/commands';

import Author from '../models/author';

import { EMPTY_FUNCTION } from '../helpers';

interface CoAuthorFormProps {
  /**
   * Initial name, prefilled from what the user typed in the co-author picker.
   */
  name?: string;
  /**
   * Called with the new co-author when the user confirms a valid name and
   * email.
   */
  onSubmit?: (author: Author) => void;
  /** Called when the user cancels (Escape, or the Cancel button). */
  onCancel?: () => void;
}

export default function CoAuthorForm(rawProps: CoAuthorFormProps) {
  const props = mergeProps(
    {
      onSubmit: EMPTY_FUNCTION,
      onCancel: EMPTY_FUNCTION
    },
    rawProps
  );

  let [name, setName] = createSignal(props.name);
  let [email, setEmail] = createSignal('');
  let [submitDisabled, setSubmitDisabled] = createSignal(true);

  const focusFirstInput = () => {
    requestAnimationFrame(() => nameInputRef?.focus());
  };

  const handleNameChange: JSX.InputEventHandler<HTMLInputElement, InputEvent> = (
    event
  ) => {
    setName(event.currentTarget?.value);
  };

  const handleEmailChange: JSX.InputEventHandler<HTMLInputElement, InputEvent> = (
    event
  ) => {
    setEmail(event.target.value);
  };

  const handleCancel = () => {
    props.onCancel();
  };

  const handleConfirm = () => {
    if (!isInputValid()) return;
    props.onSubmit(new Author(email(), name() ?? ''));
  };

  let nameInputRef: HTMLInputElement | undefined = undefined;
  let emailInputRef: HTMLInputElement | undefined = undefined;

  onMount(() => focusFirstInput());

  const isInputValid = createMemo(() => {
    if (!name()) return false;
    if (!email().includes('@')) return false;
    return true;
  });

  createEffect(() => {
    setSubmitDisabled(!isInputValid());
  });

  return (
    <div class="github-CoAuthorForm native-key-bindings">
      <Commands target=".github-CoAuthorForm">
        <Command command="core:cancel" callback={handleCancel} />
        <Command command="core:confirm" callback={handleConfirm} />
      </Commands>
      <label class="github-CoAuthorForm-row">
        <span class="github-CoAuthorForm-label">Name:</span>
        <input
          type="text"
          placeholder="Co-author name"
          ref={nameInputRef}
          class="input-text github-CoAuthorForm-name"
          value={name()}
          onInput={handleNameChange}
          tabIndex="1"
        />
      </label>
      <label class="github-CoAuthorForm-row">
        <span class="github-CoAuthorForm-label">Email:</span>
        <input
          type="email"
          placeholder="foo@bar.com"
          ref={emailInputRef}
          class="input-text github-CoAuthorForm-email"
          value={email()}
          onInput={handleEmailChange}
          tabIndex="2"
        />
      </label>
      <footer class="github-CoAuthorForm-row has-buttons">
        <button
          class="btn github-CancelButton"
          tabIndex="3"
          onClick={handleCancel}
        >
          Cancel
        </button>
        <button
          class="btn btn-primary"
          disabled={submitDisabled()}
          tabIndex="4"
          onClick={handleConfirm}
        >
          Add Co-Author
        </button>
      </footer>
    </div>
  );
}
