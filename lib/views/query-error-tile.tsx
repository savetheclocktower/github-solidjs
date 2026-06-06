import { For, Match, Switch, onMount } from 'solid-js';

import Octicon from '../atom/octicon';

interface QueryErrorMessageProps {
  body: string;
  icon: string;
}

function QueryErrorMessage(props: QueryErrorMessageProps) {
  return (
    <p class="github-QueryErrorTile-message">
      <Octicon icon={props.icon} />
      {props.body}
    </p>
  );
}

interface QueryErrorTileProps {
  error: {
    response?: { status: number };
    responseText?: string;
    network?: boolean;
    errors?: Array<{ message: string }>;
  };
}

export default function QueryErrorTile(props: QueryErrorTileProps) {
  onMount(() => {
    console.error('Error encountered in subquery', props.error);
  });

  return (
    <div class="github-QueryErrorTile">
      <div class="github-QueryErrorTile-messages">
        <Switch>
          <Match when={!!props.error.errors}>
            <For each={props.error.errors}>
              {(error) => (
                <QueryErrorMessage body={error.message} icon="alert" />
              )}
            </For>
          </Match>
          <Match when={!!props.error.response && !!props.error.responseText}>
            <QueryErrorMessage body={props.error.responseText!} icon="alert" />
          </Match>
          <Match when={!!props.error.network}>
            <QueryErrorMessage body="Offline" icon="alignment-unalign" />
          </Match>
          <Match when={true}>
            <QueryErrorMessage body={props.error.toString()} icon="alert" />
          </Match>
        </Switch>
      </div>
    </div>
  );
}
