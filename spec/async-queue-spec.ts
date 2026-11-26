import AsyncQueue from '../lib/async-queue';

import { assert, waitForCondition } from './helpers';

/** A task that runs until the test calls `finish`. */
class Task {
  started = false;
  finished = false;
  private resolve?: (value: string) => void;
  private reject?: (error: Error) => void;

  constructor(
    readonly name: string,
    readonly error = false
  ) {}

  run = () => {
    this.started = true;
    this.finished = false;
    return new Promise<string>((resolve, reject) => {
      this.resolve = resolve;
      this.reject = reject;
    });
  };

  finish = () => {
    this.finished = true;
    if (this.error) {
      this.reject!(new Error(this.name));
    } else {
      this.resolve!(this.name);
    }
  };
}

describe('AsyncQueue', () => {
  beforeEach(() => jasmine.useRealClock());

  it('runs items in parallel up to the set max', async () => {
    let queue = new AsyncQueue({ parallelism: 3 });

    let tasks = [
      new Task('task 1'),
      new Task('task 2', true),
      new Task('task 3'),
      new Task('task 4'),
      new Task('task 5')
    ];
    let results: Array<string | false> = [false, false, false, false, false];
    let errors: Array<Error | false> = [false, false, false, false, false];

    tasks.forEach((task, i) => {
      queue
        .push(() => task.run())
        .then((value) => {
          results[i] = value as string;
        })
        .catch((err: Error) => {
          errors[i] = err;
        });
    });

    assert.isTrue(tasks[0].started);
    assert.isTrue(tasks[1].started);
    assert.isTrue(tasks[2].started);
    assert.isFalse(tasks[3].started);
    assert.isFalse(tasks[4].started);

    assert.isFalse(results[0]);

    tasks[0].finish();
    assert.isTrue(tasks[0].finished);
    await waitForCondition(() => results[0] === 'task 1', 'task 1 result');
    assert.isFalse(tasks[1].finished);
    assert.isFalse(results[1]);

    assert.isTrue(tasks[3].started);
    assert.isFalse(tasks[4].started);

    tasks[1].finish();
    assert.isTrue(tasks[1].finished);
    assert.isFalse(tasks[2].finished);
    await waitForCondition(
      () => errors[1] && errors[1].message === 'task 2',
      'task 2 error'
    );

    assert.isTrue(tasks[4].started);
  });

  it('runs non-parallelizable tasks serially', async () => {
    let queue = new AsyncQueue({ parallelism: 3 });

    let tasks = [
      new Task('task 1'),
      new Task('task 2'),
      new Task('task 3'),
      new Task('task 4'),
      new Task('task 5'),
      new Task('task 6')
    ];

    let p0 = queue.push(() => tasks[0].run());
    let p1 = queue.push(() => tasks[1].run());
    let p2 = queue.push(() => tasks[2].run(), { parallel: false });
    let p3 = queue.push(() => tasks[3].run(), { parallel: false });
    queue.push(() => tasks[4].run());
    queue.push(() => tasks[5].run());

    assert.isTrue(tasks[0].started);
    assert.isTrue(tasks[1].started);
    assert.isFalse(tasks[2].started); // not parallelizable
    assert.isFalse(tasks[3].started);
    assert.isFalse(tasks[4].started);
    assert.isFalse(tasks[5].started);

    tasks[0].finish();
    await p0;
    assert.isFalse(tasks[2].started); // still can't be started
    assert.isFalse(tasks[3].started);

    tasks[1].finish();
    await p1;
    await waitForCondition(() => tasks[2].started, 'task 3 to start');
    assert.isFalse(tasks[3].started); // still can't be started

    tasks[2].finish();
    await p2;
    await waitForCondition(() => tasks[3].started, 'task 4 to start');
    assert.isFalse(tasks[4].started); // 4 is non-parallelizable, so 5 waits

    tasks[3].finish();
    await p3;
    // Both can start, since they're parallelizable.
    await waitForCondition(() => tasks[4].started, 'task 5 to start');
    assert.isTrue(tasks[5].started);
  });

  it('continues to work when tasks throw synchronous errors', async () => {
    let queue = new AsyncQueue({ parallelism: 1 });

    let p1 = queue.push(() => {
      throw new Error('error thrown from task 1');
    });
    let p2 = queue.push(() => new Promise((res) => res(2)));

    await assert.isRejected(p1);
    assert.strictEqual(await p2, 2);
  });
});
