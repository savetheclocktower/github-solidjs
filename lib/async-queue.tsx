interface AbstractTask {
  getPromise(): Promise<unknown>;
  runsInParallel(): boolean;
  runsInSerial(): boolean;
  execute(): Promise<void>;
}

/**
 * A single asynchronous task meant to run in an {@link AsyncQueue}.
 */
// The `TResult` generic type will be inferred from the return value of the
// function in the constructor.
class Task<TResult = unknown> implements AbstractTask {
  fn: () => Promise<TResult>;
  parallel: boolean;

  promise: Promise<TResult>;
  resolve!: (value: TResult) => void;
  reject!: (reason?: any) => void;

  constructor(
    fn: () => Promise<TResult>,
    parallel: boolean = true
  ) {
    this.fn = fn;
    this.parallel = parallel;
    this.promise = new Promise((resolve, reject) => {
      this.resolve = resolve;
      this.reject = reject;
    });
  }

  async execute () {
    try {
      let value = await this.fn.call(undefined);
      this.resolve(value);
    } catch (err) {
      this.reject(err);
    }
  }

  runsInParallel () {
    return this.parallel;
  }

  runsInSerial () {
    return !this.parallel;
  }

  getPromise() {
    return this.promise;
  }
}

/**
 * A queue for managing a number of asynchronous tasks.
 *
 * Can be parallelized, but individual tasks are allowed to insist on running
 * serially instead.
 *
 * `AsyncQueue` will attempt to pull a new task from the queue and execute it
 * whenever (a) an existing task finishes, or (b) a new task is added to the
 * queue via {@link AsyncQueue#push}.
 */
class AsyncQueue {
  parallelism: number;

  tasksInProgress: number = 0;
  nonParallelizableOperation: boolean = false;
  queue: AbstractTask[] = [];

  disposed: boolean = false;

  constructor(options: {
    parallelism?: number
  } = {}) {
    this.parallelism = options.parallelism || 1;
    this.nonParallelizableOperation = false;
    this.tasksInProgress = 0;
    this.queue = [];
  }

  /**
   * Push a function onto the queue for eventual execution. The function must
   * return a proimse.
   */
  // The generic type will be inferred from the return value of the function.
  push<TTaskResult = unknown>(
    fn: () => Promise<TTaskResult>,
    { parallel = true }: { parallel?: boolean } = {}
  ) {
    let task = new Task<TTaskResult>(fn, parallel);
    this.queue.push(task);
    this.processQueue();
    return task.getPromise();
  }

  /**
   * Private: Consume items from the queue whenever there is capacity to run a
   * task.
   */
  private processQueue () {
    if (
      this.queue.length === 0 ||
      this.nonParallelizableOperation ||
      this.disposed
    ) return;

    let [task] = this.queue;

    let canRunParallelOp = task.runsInParallel() && this.tasksInProgress < this.parallelism;
    let canRunSerialOp = task.runsInSerial() && this.tasksInProgress === 0;

    if (canRunSerialOp || canRunParallelOp) {
      this.processTask(task, task.runsInParallel());
      this.queue.shift();
      this.processQueue();
    }
  }

  private async processTask (
    task: AbstractTask,
    runsInParallel: boolean
  ) {
    if (this.disposed) return;
    this.tasksInProgress++;

    if (!runsInParallel) {
      this.nonParallelizableOperation = true;
    }
    try {
      await task.execute();
    } finally {
      this.tasksInProgress--;
      this.nonParallelizableOperation = false;
      this.processQueue();
    }
  }

  dispose () {
    this.queue = [];
    this.disposed = true;
  }
}

export default AsyncQueue;
