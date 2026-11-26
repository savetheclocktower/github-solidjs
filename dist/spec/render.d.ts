import { render } from '@solidjs/testing-library';
import { QueryClient } from '@tanstack/solid-query';
import { JSX } from 'solid-js';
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
/**
 * Render `ui` inside the providers this package's components rely on: the
 * Atom services context and a TanStack `QueryClient` (with retries off, so
 * failures surface immediately). The environment's workspace element is
 * attached to the document so panels, focus, and layout behave as in Pulsar.
 */
export declare function renderWithPulsar(ui: () => JSX.Element, options?: PulsarRenderOptions): PulsarRenderResult;
