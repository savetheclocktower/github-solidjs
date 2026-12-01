import { CompositeDisposable, Disposable } from 'event-kit';

import Switchboard from '../lib/switchboard';

import { assert } from './helpers';

type Generated = Record<string, (...args: any[]) => any>;

describe('Switchboard', () => {
  let switchboard: Switchboard;

  beforeEach(() => {
    switchboard = new Switchboard();
  });

  describe('events', () => {
    let sub: Disposable | undefined;

    afterEach(() => {
      sub?.dispose();
    });

    it('synchronously broadcasts events', () => {
      let observed = 0;
      sub = switchboard.onDid('test', () => observed++);

      assert.equal(observed, 0);
      switchboard.did('test');
      assert.equal(observed, 1);
    });
  });

  describe('promises', () => {
    it('creates and resolves a Promise for an event', async () => {
      let promise = switchboard.getPromise('testing');

      let payload = {};
      switchboard.did('testing', payload);

      assert.strictEqual(await promise, payload);
    });

    it('supports multiple consumers of the same Promise', async () => {
      let promise0 = switchboard.getPromise('testing');
      let promise1 = switchboard.getPromise('testing');
      assert.strictEqual(promise0, promise1);

      let payload = {};
      switchboard.did('testing', payload);

      assert.strictEqual(await promise0, payload);
      assert.strictEqual(await promise1, payload);
    });

    it('creates new Promises for repeated events', async () => {
      let promise0 = switchboard.getPromise('testing');
      switchboard.did('testing', 0);
      assert.equal(await promise0, 0);

      let promise1 = switchboard.getPromise('testing');
      assert.notStrictEqual(promise1, promise0);
      switchboard.did('testing', 1);
      assert.equal(await promise1, 1);
    });

    it('"resolves" an event that has no Promise', () => {
      switchboard.did('anybody-there', {});
    });
  });

  // Ensure that all of the `didXyz`, `onDidXyz`, and `getXyzPromise` method
  // triplets are aligned correctly.
  describe('function triplets', () => {
    let baseNames = Object.getOwnPropertyNames(Switchboard.prototype)
      .map((methodName) => /^did(.+)$/.exec(methodName))
      .filter((match) => match !== null)
      .map((match) => match![1]);

    it('generates a triplet for each event', () => {
      assert.isTrue(baseNames.length > 0);
      assert.include(baseNames, 'UpdateRepository');
      let methods = switchboard as unknown as Generated;
      for (let baseName of baseNames) {
        assert.strictEqual(typeof methods[`onDid${baseName}`], 'function', `onDid${baseName}`);
        assert.strictEqual(typeof methods[`get${baseName}Promise`], 'function', `get${baseName}Promise`);
      }
    });

    for (let baseName of baseNames) {
      it(`resolves the correct Promise for ${baseName}`, async () => {
        let methods = switchboard as unknown as Generated;
        let allPromises: Promise<unknown>[] = [];
        let positiveResults: unknown[] = [];
        let negativeResults: unknown[] = [];
        let positiveResolver: ((payload: unknown) => void) | null = null;
        let negativeResolvers: Array<(payload: unknown) => void> = [];
        let subscriptions = new CompositeDisposable();

        for (let other of baseNames) {
          let results = other === baseName ? positiveResults : negativeResults;
          allPromises.push(methods[`get${other}Promise`]().then((payload: unknown) => results.push(payload)));
          subscriptions.add(methods[`onDid${other}`]((payload: unknown) => results.push(payload)));
          let resolver = methods[`did${other}`].bind(switchboard);
          if (other === baseName) positiveResolver = resolver;
          else negativeResolvers.push(resolver);
        }

        positiveResolver!('yes');
        negativeResolvers.forEach((resolver) => resolver('no'));

        await Promise.all(allPromises);
        subscriptions.dispose();

        assert.lengthOf(positiveResults, 2);
        assert.isTrue(positiveResults.every((result) => result === 'yes'));
        assert.lengthOf(negativeResults, (baseNames.length - 1) * 2);
        assert.isTrue(negativeResults.every((result) => result === 'no'));
      });
    }
  });
});
