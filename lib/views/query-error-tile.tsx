import { For, Match, onMount, Switch } from 'solid-js';

import Octicon from '../atom/octicon';

import { QueryError } from './query-error-view';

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
  /** Usually a `QueryError`; anything else shows its `toString()`. */
  error: unknown;
}

export default function QueryErrorTile(props: QueryErrorTileProps) {
  onMount(() => {
    console.error('Error encountered in subquery', props.error);
  });

  const queryError = () => (QueryError.is(props.error) ? props.error : null);

  return (
    <div class="github-QueryErrorTile">
      <div class="github-QueryErrorTile-messages">
        <Switch>
          <Match when={(queryError()?.graphQLErrors.length ?? 0) > 0}>
            <For each={queryError()!.graphQLErrors}>
              {(error) => (
                <QueryErrorMessage body={error.message} icon="alert" />
              )}
            </For>
          </Match>
          <Match when={queryError()?.isOffline}>
            <QueryErrorMessage body="Offline" icon="alignment-unalign" />
          </Match>
          <Match
            when={
              queryError()?.status !== undefined && queryError()?.networkError
            }
          >
            <QueryErrorMessage
              body={queryError()!.networkError!.message}
              icon="alert"
            />
          </Match>
          <Match when={true}>
            <QueryErrorMessage body={String(props.error)} icon="alert" />
          </Match>
        </Switch>
      </div>
    </div>
  );
}
