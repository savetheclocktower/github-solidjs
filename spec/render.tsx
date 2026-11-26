// Rendering Solid components in specs.
//
// Specs run in Pulsar's test window, so the DOM is real Chromium and the Atom
// environment is real: components can use `TextEditor`s, panels, commands,
// and tooltips without mocks. This wraps `@solidjs/testing-library`'s `render`
// with what every component in this package expects to find above it.
//
// Query with `screen` (it searches `document.body`), not the container
// `render` returns: things like dialogs render into the workspace's panels,
// outside that container. And don't pass Jasmine-1 `expect`/`assert` calls to
// a retrying helper — they record failures rather than throw — use
// `waitForCondition` from `./helpers` with a predicate instead.

import { render } from '@solidjs/testing-library';
import { QueryClient, QueryClientProvider } from '@tanstack/solid-query';
import { JSX } from 'solid-js';

import { AtomServicesProvider } from '../lib/atom-environment';

export interface PulsarRenderOptions {
  /**
   * The environment to render into. Defaults to `atom`, the test window's
   * environment, which Pulsar's spec helper resets after every spec
   * (`atom.reset()`), so specs don't see each other's workspace or config.
   */
  atomEnv?: typeof atom;
}

export type PulsarRenderResult = ReturnType<typeof render> & {
  atomEnv: typeof atom;
  queryClient: QueryClient;
};

// Torn down after every spec. `@solidjs/testing-library` registers its own
// `afterEach` to dispose rendered components; this one disposes the query
// client set up around them. (Pulsar's spec helper resets `atom` and empties
// `#jasmine-content` itself.)
let teardowns: Array<() => void> = [];
afterEach(() => {
  for (let teardown of teardowns.splice(0)) teardown();
});

/**
 * Render `ui` inside the providers this package's components rely on: the
 * Atom services context and a TanStack `QueryClient` (with retries off, so
 * failures surface immediately). The environment's workspace element is
 * attached to the document so panels, focus, and layout behave as in Pulsar.
 */
export function renderWithPulsar(
  ui: () => JSX.Element,
  options: PulsarRenderOptions = {}
): PulsarRenderResult {
  // Pulsar's spec helper fakes `setTimeout` for every spec. Components need
  // real timers (TanStack Query schedules with them, as do `waitForCondition`
  // and testing-library's helpers), so switch back; a spec that wants the fake
  // clock can call `jasmine.useMockClock()` after rendering.
  jasmine.useRealClock();

  let atomEnv = options.atomEnv ?? atom;
  jasmine.attachToDOM(atomEnv.views.getView(atomEnv.workspace));

  let queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  });

  let result = render(() => (
    <AtomServicesProvider environment={atomEnv}>
      <QueryClientProvider client={queryClient}>{ui()}</QueryClientProvider>
    </AtomServicesProvider>
  ));

  teardowns.push(() => {
    result.unmount();
    queryClient.clear();
  });

  return { ...result, atomEnv, queryClient };
}
