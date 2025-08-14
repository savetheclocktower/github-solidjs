import { Show, mergeProps } from 'solid-js';

import Commands, { Command } from '../atom/commands';
import Panel from '../atom/panel';
import { TabbableButton } from './tabbable';

export default function DialogView (rawProps) {
  let props = mergeProps(
    {
      acceptEnabled: true,
      acceptText: 'Accept',
    },
    rawProps
  );

  return (
    <Panel workspace={props.workspace} location="modal">
      <div class="github-Dialog">
        <Commands registry={props.commands} target=".github-Dialog">
          <Command command="core:confirm" callback={props.accept} />
          <Command command="core:cancel" callback={props.cancel} />
        </Commands>
        <Show
          when={props.prompt()}
        >
          <header class="github-DialogPrompt">{props.prompt()}</header>
        </Show>
        <main class="github-DialogForm">{props.children}</main>
        <footer class="github-DialogFooter">
          <div class="github-DialogInfo">
            <Show
              when={props.progressMessage() && props.inProgress()}
            >
              <>
                <span class="inline-block loading loading-spinner-small" />
                <span class="github-DialogProgress-message">{props.progressMessage()}</span>
              </>
            </Show>
            <Show
              when={props.error()}
            >
              <ul class="error-messages">
                <li>{props.error().userMessage ?? props.error().message}</li>
              </ul>
            </Show>
          </div>
          <div class="github-DialogButtons">
            <TabbableButton
              tabGroup={props.tabGroup()}
              commands={props.commands()}
              class="btn github-Dialog-cancelButton"
              onClick={props.cancel}
            >
              Cancel
            </TabbableButton>
            <TabbableButton
              tabGroup={props.tabGroup}
              commands={props.commands}
              class={`btn btn-primary github-Dialog-acceptButton ${props.acceptClassName() ?? ''}`}
            >
              {props.acceptText()}
            </TabbableButton>
          </div>
        </footer>
      </div>
    </Panel>
  );
}
