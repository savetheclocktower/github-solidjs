import { For, Show, mergeProps } from 'solid-js';

interface ErrorViewProps {
  title?: string;
  descriptions?: string[];
  preformatted?: boolean;

  retry?(): unknown;
  logout?(): unknown;
}

export default function ErrorView(rawProps: ErrorViewProps) {
  const props = mergeProps(
    {
      title: 'Error',
      descriptions: ['An unknown error occurred'],
      preformatted: false
    },
    rawProps
  );

  return (
    <div class="github-Message">
      <div class="github-Message-wrapper">
        <h1 class="github-Message-title">{props.title}</h1>
        <For each={props.descriptions}>
          {(description) => (
            <>
              <Show when={props.preformatted}>
                <pre class="github-Message-description">{description}</pre>
              </Show>
              <Show when={!props.preformatted}>
                <p class="github-Message-description">{description}</p>
              </Show>
            </>
          )}
        </For>
        <div class="github-Message-action">
          <Show when={props.retry}>
            <button
              class="github-Message-button btn btn-primary"
              onClick={props.retry}
            >
              Try Again
            </button>
          </Show>
          <Show when={props.logout}>
            <button
              class="github-Message-button btn btn-logout"
              onClick={props.logout}
            >
              Logout
            </button>
          </Show>
        </div>
      </div>
    </div>
  );
}
