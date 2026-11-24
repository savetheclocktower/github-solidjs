import { onCleanup, onMount } from 'solid-js';

import Octicon from '../atom/octicon';

interface OfflineViewProps {
  retry(): unknown;
}

/**
 * Shown when a request fails because there's no network connection. Retries
 * automatically when the browser reports that it's back online.
 */
export default function OfflineView(props: OfflineViewProps) {
  // Call through `props`, so a changed `retry` prop is the one that runs.
  const retry = () => void props.retry();

  onMount(() => window.addEventListener('online', retry));
  onCleanup(() => window.removeEventListener('online', retry));

  return (
    <div class="github-Offline github-Message">
      <div class="github-Message-wrapper">
        <Octicon class="github-Offline-logo" icon="alignment-unalign" />
        <h1 class="github-Message-title">Offline</h1>
        <p class="github-Message-description">
          You don't seem to be connected to the Internet. When you're back
          online, we'll try again.
        </p>
        <p class="github-Message-action">
          <button class="github-Message-button btn" onClick={retry}>
            Retry
          </button>
        </p>
      </div>
    </div>
  );
}
