declare global {
  var fdescribe: (description: string, def: () => void | Promise<void>) => void;
  var ffdescribe: (
    description: string,
    def: () => void | Promise<void>
  ) => void;
  var ffdescribe: (
    description: string,
    def: () => void | Promise<void>
  ) => void;

  var fit: (description: string, def: () => void | Promise<void>) => void;
  var ffit: (description: string, def: () => void | Promise<void>) => void;
  var fffit: (description: string, def: () => void | Promise<void>) => void;

  var buildAtomEnvironment: () => typeof atom;

  interface Function {
    callCount?: number;
    argsForCall?: unknown[][];
  }

  declare namespace jasmine {
    interface Spy {
      reset(): void;
    }
    function useRealClock(): void;
    function useMockClock(): void;
    /**
     * Pulsar's spec helper: attaches `element` to `#jasmine-content`, which is
     * emptied after each spec.
     */
    function attachToDOM(element: Element): void;
  }
}

export {};
