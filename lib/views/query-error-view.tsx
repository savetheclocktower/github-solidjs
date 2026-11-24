import { CombinedError } from '@urql/core';
import { NotificationOptions } from 'atom';
import { Match, splitProps, Switch } from 'solid-js';

import { useAtom } from '../atom-environment';

import ErrorView from './error-view';
import GithubLoginView from './github-login-view';

// URQL doesn't export this, but we can derive it.
export type GraphQLError = CombinedError['graphQLErrors'][number];

export function useReportQueryError() {
  const { notifications } = useAtom();
  return (friendlyMessage: string, err: unknown) => {
    const opts: NotificationOptions = { dismissable: true };

    if (QueryError.is(err)) {
      if (err.isOffline) {
        opts.icon = 'alignment-unalign';
        opts.description = 'It looks like you’re offline right now.';
      } else if (err.networkError) {
        opts.description = 'The GitHub API reported an error.';
        opts.detail = `${err.status ?? ''} ${err.networkError.message}`.trim();
      } else {
        opts.detail = err.graphQLErrors.map((e) => e.message).join('\n');
      }
    } else if (err instanceof Error) {
      opts.detail = err.stack;
    }

    notifications.addError(friendlyMessage, opts);
  };
}

/**
 * The base class for any errors encountered during GraphQL requests.
 */
export class QueryError extends Error {
  static is(error: any): error is QueryError {
    return error instanceof QueryError;
  }

  static fromCombinedError(err: CombinedError) {
    return new QueryError(err.message, {
      cause: err,
      networkError: err.networkError,
      graphQLErrors: err.graphQLErrors,
      status:
        typeof err.response?.status === 'number'
          ? err.response.status
          : undefined
    });
  }

  name = 'QueryError';

  /** The request never got a GraphQL response (offline, DNS/HTTP failure). */
  readonly networkError?: Error;

  /** Errors the API reported in its response. */
  graphQLErrors: GraphQLError[];

  /** HTTP status (when we make it to a response). */
  readonly status?: number;

  constructor(
    message: string,
    options: {
      cause?: unknown;
      networkError?: Error;
      graphQLErrors?: GraphQLError[];
      status?: number;
    } = {}
  ) {
    super(message, { cause: options.cause });
    this.networkError = options.networkError;
    this.graphQLErrors = options.graphQLErrors ?? [];
    this.status = options.status;
  }

  addErrors(...errors: GraphQLError[]) {
    return this.graphQLErrors.push(...errors);
  }

  get isOffline() {
    return !!this.networkError && this.status === undefined;
  }
}

/** The API returned neither data nor an error. */
export class UnknownQueryError extends QueryError {
  name = 'UnknownQueryError';
}

interface QueryErrorViewProps {
  /** Usually a `QueryError`, but any error renders (e.g. a keytar failure). */
  error: Error;
  login(validToken: string): unknown;
  retry?(): unknown;
  logout?(): unknown;
}

export default function QueryErrorView(props: QueryErrorViewProps) {
  let [errorViewProps] = splitProps(props, ['retry', 'logout']);

  const queryError = () => (QueryError.is(props.error) ? props.error : null);
  const status = () => queryError()?.status;

  return (
    <Switch
      fallback={
        <ErrorView
          title={props.error.message}
          descriptions={[props.error.stack ?? '']}
          preformatted={true}
          {...errorViewProps}
        />
      }
    >
      <Match when={status() === 401}>
        <div class="github-GithubLoginView-Container">
          <GithubLoginView onLogin={props.login}>
            <p>
              The API endpoint returned a unauthorized error. Please try to
              re-authenticate with the endpoint.
            </p>
          </GithubLoginView>
        </div>
      </Match>
      {/* TODO: The original showed `OfflineView` here; it isn't ported yet. */}
      <Match when={queryError()?.isOffline}>
        <ErrorView
          title="You appear to be offline"
          descriptions={['Check your connection, then try again.']}
          {...errorViewProps}
        />
      </Match>
      <Match when={status() !== undefined && status() !== 200}>
        <ErrorView
          title={`Received an error response: ${status()}`}
          descriptions={[queryError()?.networkError?.message ?? '']}
          preformatted={true}
          {...errorViewProps}
        />
      </Match>
      <Match when={(queryError()?.graphQLErrors.length ?? 0) > 0}>
        {/* GraphQL errors */}
        <ErrorView
          title="Query errors reported"
          descriptions={queryError()?.graphQLErrors.map((e) => e.message)}
          {...errorViewProps}
        />
      </Match>
    </Switch>
  );
}
