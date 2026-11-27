import { JSX, mergeProps, onCleanup, Show } from 'solid-js';

import Commands, { Command } from '../atom/commands';
import Panel from '../atom/panel';

import { GitError } from '../git-shell-out-strategy';
import TabGroup from '../tab-group';

import { TabbableButton } from './tabbable';

interface DialogViewProps {
  // Customization
  prompt?: string;
  progressMessage?: string;
  acceptEnabled?: boolean;
  acceptClassName?: string;
  acceptText?: string;

  // Callbacks
  accept(): unknown;
  cancel(): unknown;

  // State
  tabGroup: TabGroup;
  inProgress: boolean;
  error?: GitError;

  // Form content
  children: JSX.Element;
}

export default function DialogView(rawProps: DialogViewProps) {
  let props = mergeProps(
    {
      acceptEnabled: true,
      acceptText: 'Accept'
    },
    rawProps
  );

  // Where focus was before the dialog opened, to return to when it closes.
  // Read during setup, before anything in the dialog takes focus (its tab
  // group autofocuses a frame later).
  let previouslyFocused = document.activeElement as HTMLElement | null;
  onCleanup(() => {
    if (previouslyFocused?.isConnected) previouslyFocused.focus();
  });

  return (
    <Panel location="modal">
      <div class="github-Dialog">
        <Commands target=".github-Dialog">
          <Command
            command="core:confirm"
            callback={() => void props.accept()}
          />
          <Command command="core:cancel" callback={() => void props.cancel()} />
        </Commands>
        <Show when={props.prompt}>
          <header class="github-DialogPrompt">{props.prompt}</header>
        </Show>
        <main class="github-DialogForm">{props.children}</main>
        <footer class="github-DialogFooter">
          <div class="github-DialogInfo">
            <Show when={props.progressMessage && props.inProgress}>
              <>
                <span class="inline-block loading loading-spinner-small" />
                <span class="github-DialogProgress-message">
                  {props.progressMessage}
                </span>
              </>
            </Show>
            <Show when={!!props.error}>
              <ul class="error-messages">
                <li>{props.error!.userMessage ?? props.error!.message}</li>
              </ul>
            </Show>
          </div>
          <div class="github-DialogButtons">
            <TabbableButton
              tabGroup={props.tabGroup}
              class="btn github-Dialog-cancelButton"
              onClick={props.cancel}
            >
              Cancel
            </TabbableButton>
            <TabbableButton
              tabGroup={props.tabGroup}
              class={`btn btn-primary github-Dialog-acceptButton ${props.acceptClassName ?? ''}`}
              onClick={() => void props.accept()}
              disabled={!props.acceptEnabled || props.inProgress}
            >
              {props.acceptText}
            </TabbableButton>
          </div>
        </footer>
      </div>
    </Panel>
  );
}
