import { Match, Switch, splitProps } from 'solid-js';

import ErrorView from './error-view';
import GithubLoginView from './github-login-view';

function isErrorWithMessage(item: any): item is { message: string } {
  if (typeof item !== 'object' || item == null) return false;
  return typeof item.message === 'string';
}

export class QueryError extends Error {
  static is(error: any): error is QueryError {
    return error instanceof QueryError;
  }

  name = 'QueryError';
  errors?: Array<{ message: string }>;
  response?: { status: number };
  responseText?: string;

  constructor(message: string, errors?: Array<{ message: string }>) {
    super(message);
    this.errors = errors;
  }

  addErrors(...errors: Array<{ message: string }>) {
    this.errors ??= [];
    return this.errors.push(...errors);
  }
}

export class UnknownQueryError extends QueryError {
  name = 'UnknownQueryError';

  constructor(error: unknown) {
    let message = isErrorWithMessage(error)
      ? error.message
      : typeof error === 'string'
      ? error
      : 'Unknown error';
    super(message);
    this.errors = [];
    if (isErrorWithMessage(error)) {
      this.addErrors(error);
    }
  }
}
// export interface QueryError {
//   name: string;
//   message: string;
//   stack: string;
//   response?: {
//     status: number;
//   };
//   responseText?: string;
//   errors?: Array<{ message: string }>;
// }
//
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
