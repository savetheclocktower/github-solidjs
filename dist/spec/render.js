'use strict';

var index$1 = require('../index7.js');
var index = require('../index3.js');
var lib_atomEnvironment = require('../lib/atom-environment.js');
var solid = require('../solid.js');
require('../_commonjsHelpers.js');
require('../web.js');

// Torn down after every spec. `@solidjs/testing-library` registers its own
// `afterEach` to dispose rendered components; this one disposes the query
// client set up around them. (Pulsar's spec helper resets `atom` and empties
// `#jasmine-content` itself.)
let teardowns = [];
afterEach(() => {
  for (let teardown of teardowns.splice(0)) teardown();
});
/**
 * Render `ui` inside the providers this package's components rely on: the
 * Atom services context and a TanStack `QueryClient` (with retries off, so
 * failures surface immediately). The environment's workspace element is
 * attached to the document so panels, focus, and layout behave as in Pulsar.
 */
function renderWithPulsar(ui, options = {}) {
  // Pulsar's spec helper fakes `setTimeout` for every spec. Components need
  // real timers (TanStack Query schedules with them, as do `waitForCondition`
  // and testing-library's helpers), so switch back; a spec that wants the fake
  // clock can call `jasmine.useMockClock()` after rendering.
  jasmine.useRealClock();
  let atomEnv = options.atomEnv ?? atom;
  jasmine.attachToDOM(atomEnv.views.getView(atomEnv.workspace));
  let queryClient = new index.QueryClient({
    defaultOptions: {
      queries: {
        retry: false
      },
      mutations: {
        retry: false
      }
    }
  });
  let result = index$1.render(() => solid.createComponent(lib_atomEnvironment.AtomServicesProvider, {
    environment: atomEnv,
    get children() {
      return solid.createComponent(index.QueryClientProvider, {
        client: queryClient,
        get children() {
          return ui();
        }
      });
    }
  }));
  teardowns.push(() => {
    result.unmount();
    queryClient.clear();
  });
  return {
    ...result,
    atomEnv,
    queryClient
  };
}

exports.renderWithPulsar = renderWithPulsar;
