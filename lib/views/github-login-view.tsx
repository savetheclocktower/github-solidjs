import { createSignal, Match, mergeProps, Show, Switch } from 'solid-js';
import { JSX } from 'solid-js/jsx-runtime';

import { eventHasTargetValue } from '../helpers';
import { INSUFFICIENT } from '../shared/keytar-strategy';

interface GithubLoginViewProps {
  children?: JSX.Element;
  onLogin?(token: string): unknown;
  tokenStatus?: symbol;
}

const DEFAULT_CONTENT = (
  <div class="initialize-repo-description">
    <span>Log in to GitHub to access PR information and more!</span>
  </div>
);

export default function GithubLoginView(rawProps: GithubLoginViewProps) {
  const props = mergeProps(
    {
      children: DEFAULT_CONTENT,
      onLogin: (_token: string) => {},
      tokenStatus: Symbol()
    },
    rawProps
  );

  const [token, setToken] = createSignal<string>('');
  const [isLoggingIn, setIsLoggingIn] = createSignal<boolean>(false);

  const handleSubmitToken = () => props.onLogin(token());
  const handleTokenChange = (event: Event) => {
    if (!eventHasTargetValue(event)) return;
    setToken(event.target.value);
  };
  const handleLoginClick = () => setIsLoggingIn(true);
  const handleCancelTokenClick = (event: MouseEvent) => {
    event.preventDefault();
    setIsLoggingIn(false);
  };
  const handleSubmitTokenClick = (event: MouseEvent) => {
    event.preventDefault();
    handleSubmitToken();
  };

  return (
    <div class="github-GithubLoginView">
      <Switch>
        <Match when={isLoggingIn()}>
          <form
            class="github-GithubLoginView-Subview"
            onSubmit={handleSubmitToken}
          >
            <div class="github-GitHub-LargeIcon icon icon-mark-github" />
            <h1>Enter Token</h1>
            <ol>
              <li>
                Visit{' '}
                <a href="https://github.com/settings/tokens/new?scopes=repo,workflow,user:email,read:org&description=Pulsar%20github%20package">
                  github.com/settings/tokens
                </a>{' '}
                to generate a new Personal Access Token (classic).
                <sup>
                  <a href="https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/creating-a-personal-access-token#creating-a-personal-access-token-classic">
                    [docs]
                  </a>
                </sup>
              </li>
              <li>
                Ensure it has the following permissions: <code>repo</code>,{' '}
                <code>workflow</code>, <code>read:org</code>, and{' '}
                <code>user:email</code>.
              </li>
              <li>Enter the token below:</li>
            </ol>

            <Show when={props.tokenStatus === INSUFFICIENT}>
              <span>
                Hint: Entered token has insufficient scopes. Update the scopes
                on your token and try again. See Dev Tools console for details.
              </span>
            </Show>

            <input
              type="text"
              class="input-text native-key-bindings"
              placeholder="Enter your token..."
              value={token()}
              onChange={handleTokenChange}
            />
            <ul>
              <li>
                <button
                  type="button"
                  onClick={handleCancelTokenClick}
                  class="btn icon icon-remove-close"
                >
                  Cancel
                </button>
              </li>
              <li>
                <button
                  type="submit"
                  onClick={handleSubmitTokenClick}
                  class="btn btn-primary icon icon-check"
                >
                  Login
                </button>
              </li>
            </ul>
          </form>
        </Match>
        <Match when={!isLoggingIn()}>
          <div class="github-GithubLoginView-Subview">
            <div class="github-GitHub-LargeIcon icon icon-mark-github" />
            <h1>Log in to GitHub</h1>
            {props.children}
            <button
              onClick={handleLoginClick}
              class="btn btn-primary icon icon-octoface"
            >
              Login
            </button>
          </div>
        </Match>
      </Switch>
    </div>
  );
}
