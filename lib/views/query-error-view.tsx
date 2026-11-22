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
        opts.detail =
          `${err.response?.status ?? ''} ${err.networkError.message}`.trim();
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
  readonly graphQLErrors: GraphQLError[];

  /** HTTP status (when we make it to a response). */
  readonly status?: number;

  errors?: Array<{ message: string }>;
  response?: { status: number };
  responseText?: string;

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

  addErrors(...errors: Array<{ message: string }>) {
    this.errors ??= [];
    return this.errors.push(...errors);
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
  error: QueryError;
  login(validToken: string): unknown;
  retry?(): unknown;
  logout?(): unknown;
}

export default function QueryErrorView(props: QueryErrorViewProps) {
  let [errorViewProps] = splitProps(props, ['retry', 'logout']);

  return (
    <Switch>
      <Match when={props.error.response}>
        <Switch>
          {/* Unauthorized */}
          <Match when={props.error.response?.status === 401}>
            <div class="github-GithubLoginView-Container">
              <GithubLoginView onLogin={props.login}>
                <p>
                  The API endpoint returned a unauthorized error. Please try to
                  re-authenticate with the endpoint.
                </p>
              </GithubLoginView>
            </div>
          </Match>
          {/* Unknown error */}
          <Match when={true}>
            <ErrorView
              title={`Received an error response: ${
                props.error.response!.status
              }`}
              descriptions={[props.error.responseText ?? '']}
              preformatted={true}
              {...errorViewProps}
            />
          </Match>
        </Switch>
      </Match>

      <Match when={props.error.errors}>
        {/* GraphQL errors */}
        <ErrorView
          title="Query errors reported"
          descriptions={props.error.errors!.map((e) => e.message)}
          {...errorViewProps}
        />
      </Match>

      <Match when={true}>
        <ErrorView
          title={props.error.message}
          descriptions={[props.error.stack ?? '']}
          preformatted={true}
          {...errorViewProps}
        />
      </Match>
    </Switch>
  );
}
