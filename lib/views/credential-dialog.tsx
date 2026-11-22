import { CommandRegistry, Workspace } from 'atom';
import { createSignal, onMount, Show } from 'solid-js';

import { GitError } from '../git-shell-out-strategy';
import { eventHasTargetValue } from '../helpers';
import TabGroup from '../tab-group';

import DialogView from './dialog-view';
import { TabbableButton, TabbableInput } from './tabbable';

interface CredentialPayload {
  username?: string;
  password: string;
  remember?: boolean;
}

interface CredentialDialogProps {
  // Model
  request: {
    getParams(): { prompt?: string } & Record<string, unknown>;
    accept(payload: CredentialPayload): unknown;
    cancel(): unknown;
  };
  inProgress?: boolean;
  error?: GitError;

  // Atom environment
  commands: CommandRegistry;
  workspace: Workspace;
}

export default function CredentialDialog(props: CredentialDialogProps) {
  const tabGroup = new TabGroup();

  let [username, setUsername] = createSignal('');
  let [password, setPassword] = createSignal('');
  let [remember, setRemember] = createSignal(false);
  let [showPassword, setShowPassword] = createSignal(false);

  let canSignIn = () => {
    if (!props.request.getParams().includeUsername) return true;
    if (username().length > 0) return true;
    return false;
  };

  onMount(() => tabGroup.autofocus());

  let accept = () => {
    if (!canSignIn()) return Promise.resolve();

    let params = props.request.getParams();

    let payload: CredentialPayload = { password: password() };

    if (params.includeUsername) {
      payload.username = username();
    }

    if (params.includeRemember) {
      payload.remember = remember();
    }

    return props.request.accept(payload);
  };

  const handleUsernameChange = (event: InputEvent) => {
    if (!eventHasTargetValue(event)) return;
    setUsername(event.target.value);
  };

  const handlePasswordChange = (event: InputEvent) => {
    if (!eventHasTargetValue(event)) return;
    setPassword(event.target.value);
  };

  let params = () => props.request.getParams();

  return (
    <DialogView
      prompt={params().prompt}
      acceptEnabled={canSignIn()}
      acceptText="Sign in"
      accept={accept}
      cancel={props.request.cancel}
      tabGroup={tabGroup}
      inProgress={props.inProgress ?? false}
      error={props.error}
      workspace={props.workspace}
      commands={props.commands}
    >
      <Show when={props.request.getParams().includeUsername}>
        <label class="github-DialogLabel github-DialogLabel--horizontal">
          Username:
          <TabbableInput
            tabGroup={tabGroup}
            commands={props.commands}
            autofocus
            type="text"
            class="input-text native-key-bindings github-Credential-username"
            value={username()}
            onChange={handleUsernameChange}
          />
        </label>
      </Show>

      <label class="github-DialogLabel github-DialogLabel--horizontal">
        Password:
        <TabbableInput
          tabGroup={tabGroup}
          commands={props.commands}
          autofocus
          type={showPassword() ? 'text' : 'password'}
          class="input-text native-key-bindings github-Credential-password"
          value={password()}
          onChange={handlePasswordChange}
        />
        <TabbableButton
          tabGroup={tabGroup}
          commands={props.commands}
          class="github-Dialog--insetButton github-Credential-visibility"
          onClick={() => setShowPassword(!showPassword())}
        >
          {showPassword() ? 'Hide' : 'Show'}
        </TabbableButton>
      </label>

      <Show when={props.request.getParams().includeRemember}>
        <label class="github-DialogLabel github-DialogLabel--horizontal github-Credential-rememberLabel">
          <TabbableInput
            tabGroup={tabGroup}
            commands={props.commands}
            class="input-checkbox github-Credential-remember"
            type="checkbox"
            checked={remember()}
            onChange={() => setRemember(!remember())}
          />
          Remember
        </label>
      </Show>
    </DialogView>
  );
}
