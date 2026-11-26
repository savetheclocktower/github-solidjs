import ActionPipelineManager from '../lib/action-pipeline';
import type Repository from '../lib/models/repository';

import { assert } from './helpers';

// The pipelines ignore the repository except to hand it to middleware.
const NO_REPOSITORY = null as unknown as Repository;

describe('ActionPipelineManager', () => {
  it('manages pipelines for a set of actions', () => {
    let actionNames = ['ONE', 'TWO'];
    let manager = new ActionPipelineManager({ actionNames });

    assert.isTrue(!!manager.getPipeline(manager.actionKeys.ONE));
    assert.isTrue(!!manager.getPipeline(manager.actionKeys.TWO));
    assert.throws(
      () => manager.getPipeline(manager.actionKeys.THREE),
      /not a known action/
    );

    let pipeline = manager.getPipeline(manager.actionKeys.ONE);
    assert.strictEqual(manager.actionKeys.ONE, pipeline.actionKey);
  });
});

describe('ActionPipeline', () => {
  let pipeline: ReturnType<ActionPipelineManager['getPipeline']>;

  // Middleware calls `next()` with no arguments, which the pipeline's
  // `NextFn` type can't express; this keeps the tests readable.
  let addMiddleware = <O>(
    name: string,
    fn: (next: () => any, repository: Repository, options: O) => unknown
  ) => pipeline.addMiddleware(name, fn as never);

  beforeEach(() => {
    let manager = new ActionPipelineManager({ actionNames: ['TEST_ACTION'] });
    pipeline = manager.getPipeline(manager.actionKeys.TEST_ACTION);
  });

  it('runs actions with no middleware', async () => {
    let base = (a: number, b: number) => Promise.resolve(a + b);
    let result = await pipeline.run(base, NO_REPOSITORY, 1, 2);
    assert.strictEqual(result, 3);
  });

  it('requires middleware to have a name', () => {
    assert.throws(
      () => pipeline.addMiddleware(null as unknown as string, () => null),
      /must be registered with a unique middleware name/
    );
  });

  it('only allows a single instance of a given middleware based on name', () => {
    pipeline.addMiddleware('testMiddleware', () => null);
    assert.throws(
      () => pipeline.addMiddleware('testMiddleware', () => null),
      /testMiddleware.*already registered/
    );
  });

  // Regression: `run`'s `reduceRight` discarded the middleware, so none of it
  // ever ran (e.g. the confirmation before a force push).
  it('registers middleware to run around the function', async () => {
    type Options = { a: number | string; b: number | string };
    let capturedArgs: unknown[] = [];
    let capturedResults: unknown[] = [];
    let options: Options = { a: 1, b: 2 };

    addMiddleware('testMiddleware1', (next, _repo, opts: Options) => {
      capturedArgs.push([opts.a, opts.b]);
      opts.a = (opts.a as number) + 1;
      opts.b = (opts.b as number) + 2;
      let result: string = next();
      capturedResults.push(result);
      return result + 1;
    });

    addMiddleware('testMiddleware2', (next, _repo, opts: Options) => {
      capturedArgs.push([opts.a, opts.b]);
      opts.a += 'a';
      opts.b += 'b';
      let result: string = next();
      capturedResults.push(result);
      return result + 'c';
    });

    let base = ({ a, b }: Options) => `${a}${b}`;
    let result = await pipeline.run(base, NO_REPOSITORY, options);

    assert.deepEqual(capturedArgs, [
      [1, 2],
      [2, 4]
    ]);
    assert.deepEqual(capturedResults, ['2a4b', '2a4bc']);
    assert.strictEqual(result, '2a4bc1');
  });

  it('hands the repository to each middleware', () => {
    let repository = { fake: true } as unknown as Repository;
    let received: unknown;
    addMiddleware('spy', (next, repo) => {
      received = repo;
      return next();
    });

    pipeline.run(() => null, repository);

    assert.strictEqual(received, repository);
  });
});
