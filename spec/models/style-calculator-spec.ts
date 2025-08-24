// import { Emitter, StyleManager } from 'atom';
import dedent from 'dedent-js';
import { Disposable } from 'event-kit';

// import temp from 'temp';
import StyleCalculator from '../../lib/models/style-calculator';
import { assert } from '../helpers';

type ConfigCallback = () => unknown;

describe('StyleCalculator', () => {
  it('updates a stylesheet based on configuration', () => {
    const configChangeCallbacks: Record<string, ConfigCallback> = {};

    spyOn(atom.styles, 'addStyleSheet');

    const configMock = {
      onDidChange: jasmine
        .createSpy('onDidChange')
        .andCallFake((configKey: string, callback: ConfigCallback) => {
          configChangeCallbacks[configKey] = callback;
          return new Disposable(() => {});
        }),
      get: (configKey: string) => `config-val-${configKey}`
    };

    const expectedCss = dedent`
      .my-thing {
        config1: config-val-config1;
        config2: config-val-config2;
      }
    `.trim();

    const styleCalculator = new StyleCalculator(atom.styles, configMock as any);
    styleCalculator.startWatching(
      'my-source-path',
      ['config1', 'config2'],
      (config) => {
        return dedent`
          .my-thing {
            config1: ${config.get('config1')};
            config2: ${config.get('config2')};
          }
        `.trim();
      }
    );

    assert.deepEqual(Object.keys(configChangeCallbacks), [
      'config1',
      'config2'
    ]);
    assert.equal(atom.styles.addStyleSheet.callCount, 1);
    let args = atom.styles.addStyleSheet.argsForCall?.[0];
    assert.deepEqual(args, [
      expectedCss,
      { sourcePath: 'my-source-path', priority: 0 }
    ]);

    configChangeCallbacks.config1();
    assert.equal(atom.styles.addStyleSheet.callCount, 2);
    assert.deepEqual(atom.styles.addStyleSheet.argsForCall?.[1], [
      expectedCss,
      { sourcePath: 'my-source-path', priority: 0 }
    ]);

    configChangeCallbacks.config2();
    assert.equal(atom.styles.addStyleSheet.callCount, 3);
    assert.deepEqual(atom.styles.addStyleSheet.argsForCall?.[2], [
      expectedCss,
      { sourcePath: 'my-source-path', priority: 0 }
    ]);
  });
});
