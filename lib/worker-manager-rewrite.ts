// import { Emitter, Task } from 'atom';
// import { randomBytes } from 'crypto';
//
// function withResolvers<T>() {
//   let resolve: (result: T | PromiseLike<T>) => void;
//   let reject: (reason?: any) => void;
//   let promise = new Promise<T>((_resolve, _reject) => {
//     resolve = _resolve;
//     reject = _reject;
//   });
//
//   return { promise, resolve: resolve!, reject: reject! };
// }
//
// // A tuple consisting of a promise and its resolver/rejecter.
// // eslint-disable-next-line @typescript-eslint/no-explicit-any
// type PromiseTuple<T> = [
//   Promise<T>,
//   (result: T | PromiseLike<T>) => void,
//   (reason?: any) => void
// ];
//
// class AbortedError extends Error {
//   name = 'AbortedError';
//
//   static is(item: unknown): item is AbortedError {
//     return item instanceof AbortedError;
//   }
// }
//
// /**
//  * Maintain a "pool" of a given resource.
//  *
//  * The pool may have a fixed maximum size. Consumers can "check out" items from
//  * the pool for a while; when they're done, they return them to the pool.
//  *
//  * If, at a given moment of need, there are no available items in the pool, a
//  * new item will be created… unless the pool is already at its maximum size, in
//  * which case the eager consumer will have to wait. Tasks waiting for free
//  * items will queue up in the order they were called and will receive each item
//  * when it becomes ready.
//  */
// export default class Pool<T> {
//   static AbortedError = AbortedError;
//
//   #all = new Set<T>();
//   #available = new Set<T>();
//   #maximumSize: number;
//
//   #queuedResolvers: Array<PromiseTuple<T>> = [];
//
//   #creatorFn: () => T | Promise<T>;
//
//   /**
//    * Construct a `Pool`.
//    *
//    * @param creatorFn A function that will create a copy of a resource. May go
//    *   async if necessary.
//    * @param options.maximumSize The maximum number of items allowed in the
//    *   pool.
//    */
//   constructor(
//     creatorFn: () => T | Promise<T>,
//     { maximumSize = 8 }: { maximumSize?: number } = {}
//   ) {
//     this.#creatorFn = creatorFn;
//     this.#maximumSize = maximumSize;
//   }
//
//   /**
//    * Use an item from the pool.
//    *
//    * Accepts one asynchronous function. The given function should have one
//    * argument (the item in the pool it will be using) and its return value will
//    * be the return value of this function.
//    *
//    * If all pool items are currently in use, this method will try to create a
//    * new item. If it can't, it will wait until the next item becomes available.
//    *
//    * There is no timeout behavior; if you want timeout functionality, please
//    * compose this function via {@link Promise.race}.
//    *
//    * You may, however, pass in an {@link AbortSignal} if you want the ability
//    * to cancel the operation. The signal will also be available to you as the
//    * second parameter of your handler just in case you're able to interrupt the
//    * work you're doing when the signal aborts.
//    *
//    * Keep in mind, though, that aborting will generate an exception that you
//    * should catch or otherwise handle.
//    */
//   async use<R>(
//     fn: (item: T, signal?: AbortSignal) => R,
//     { signal }: { signal?: AbortSignal } = {}
//   ) {
//     const item = await this.#take(signal);
//     if (signal?.aborted) {
//       throw new Pool.AbortedError('Task cancelled before item could be used');
//     }
//     const result = await fn(item, signal);
//     this.#return(item);
//     return result;
//   }
//
//   async #take(signal?: AbortSignal): Promise<T> {
//     if (this.#available.size > 0) {
//       const item = this.#getFirstAvailable();
//       if (!item) {
//         throw new Error('Should be impossible!');
//       }
//       this.#available.delete(item);
//       return item;
//     }
//     // None available to use. Can we create one?
//     if (this.#all.size < this.#maximumSize) {
//       const item = await this.#creatorFn();
//       this.#all.add(item);
//       return item;
//     }
//
//     // Otherwise we've just got to wait!
//     const { promise, resolve, reject } = withResolvers<T>();
//     const tuple: PromiseTuple<T> = [promise, resolve, reject];
//     signal?.addEventListener('abort', () => {
//       reject(
//         new Pool.AbortedError(
//           'Pool activity was cancelled while waiting for free item'
//         )
//       );
//     });
//     this.#queuedResolvers.push(tuple);
//     return await promise;
//   }
//
//   #getFirstAvailable() {
//     for (const item of this.#available) return item;
//     return null;
//   }
//
//   #return(item: T) {
//     if (this.#queuedResolvers.length > 0) {
//       // Don't return the item to the “available” set; find the first thing
//       // waiting for an item and give it straight to them. Like shopping carts
//       // at the grocery store.
//       const [_, resolve] = this.#queuedResolvers.pop()!;
//       resolve(item);
//       return;
//     }
//
//     // Otherwise put it back in the queue.
//     this.#available.add(item);
//   }
// }
//
// const somePath = 'foo';
//
// class Worker {
//   static task = new Task(somePath);
//
//   /** Whether the task has been started. */
//   static started = false;
//
//   /** Whether the task has had its listeners attached. */
//   static initialized = false;
//
//   /** Job IDs for request/response cycles. */
//   static PROMISE_META = new Map();
//
//   /** All instances of this watcher organized by unique ID. */
//   static INSTANCES = new Map();
//
//   static register(instance: Worker) {
//     this.initialize();
//     this.INSTANCES.set(instance.id, instance);
//   }
//
//   static initialize() {
//     if (this.initialized) return;
//
//     // Emitted when the worker responds to a method call.
//     this.task.on('watcher:reply', ({ id, args, error }) => {
//       let meta = this.PROMISE_META.get(id);
//       if (!meta) return;
//       if (error) {
//         meta.reject(new Error(error));
//       } else {
//         meta.resolve(args);
//       }
//       this.PROMISE_META.delete(id);
//     });
//
//     // Emitted when the worker pushes events.
//     this.task.on('watcher:events', ({ id, events }) => {
//       let instance = this.INSTANCES.get(id);
//       instance?.onEvents(events);
//     });
//
//     // Emitted when the worker pushes a watcher error.
//     this.task.on('watcher:error', ({ id, error }) => {
//       let instance = this.INSTANCES.get(id);
//       instance?.onError(new Error(error));
//     });
//
//     // Emitted when the worker is created and ready to receive method calls.
//     this.task.on('watcher:ready', () => {
//       this.PROMISE_META.get('self:start')?.resolve?.();
//     });
//
//     // Logging from the worker.
//     this.task.on('console:log', (args) => {
//       console.log(...args);
//     });
//
//     this.task.on('console:warn', (args) => {
//       console.warn(...args);
//     });
//
//     this.task.on('console:error', (args) => {
//       console.error(...args);
//     });
//
//     this.initialized = true;
//   }
//
//   static async startTask() {
//     // This is an unusual one-off task, so we'll use a special key for its
//     // promise metadata.
//     let meta = this.PROMISE_META.get('self:start');
//     if (!meta) {
//       meta = {};
//       let promise = new Promise((resolve, reject) => {
//         meta.resolve = resolve;
//         meta.reject = reject;
//         this.task.start();
//       });
//       meta.promise = promise;
//       this.PROMISE_META.set('self:start', meta);
//     }
//     await meta.promise;
//     this.started = true;
//   }
//
//   static async sendEvent(event, args) {
//     let id = this.getID();
//     let bundle = { id, event, args };
//     let meta = withResolvers<unknown>();
//     this.PROMISE_META.set(id, meta);
//     this.task.send(JSON.stringify(bundle));
//     return await meta.promise;
//   }
//
//   // Both instances and jobs have randomly-generated IDs. We use the job IDs
//   // for standard request/response cycles initiated by the renderer. We use
//   // the instance IDs for worker-initiated pushes that are routed directly
//   // to the corresponding watcher instance.
//   static getID() {
//     let id;
//     // Generate an ID that does not collide with any other IDs we're currently
//     // using.
//     do {
//       id = randomBytes(5).toString('hex');
//     } while (this.INSTANCES.has(id) || this.PROMISE_META.has(id));
//     return id;
//   }
//
//   id: string;
//
//   constructor() {
//     this.id = Worker.getID();
//   }
// }
//
// const NODE_PROCESS_TASK_STATES = {
//   PENDING: 0,
//   INPROGRESS: 1,
//   COMPLETE: 2,
//   CANCELLING: 3,
//   CANCELLED: 4
// };
//
// type OperationStateName = keyof typeof NODE_PROCESS_TASK_STATES;
// type OperationState = (typeof NODE_PROCESS_TASK_STATES)[OperationStateName];
//
// type OperationStateChangeEvent<TData, TResult> = {
//   task: Operation<TData, TResult>;
//   state: OperationState;
// };
//
// class Operation<TData, TResult> {
//   static state = NODE_PROCESS_TASK_STATES;
//
//   static id: number = 0;
//
//   id: number;
//   data: TData;
//   result?: TResult;
//   state: OperationState;
//
//   emitter = new Emitter();
//
//   constructor(data: TData) {
//     this.id = Operation.id++;
//     this.data = data;
//     this.state = Operation.state.PENDING;
//   }
//
//   setState(state: OperationState | OperationStateName) {
//     state = this.#normalizeState(state);
//     this.state = state;
//     this.emitter.emit('did-change-state', { task: this, state });
//   }
//
//   onDidChangeState(
//     callback: (event: OperationStateChangeEvent<TData, TResult>) => unknown
//   ) {
//     return this.emitter.on('did-change-state', callback);
//   }
//
//   async getPromise() {
//     await this.#awaitState('COMPLETE');
//     return this.result;
//   }
//
//   async start(startFunction: () => unknown) {
//     this.setState('INPROGRESS');
//     startFunction();
//     return await this.#awaitState('COMPLETE');
//   }
//
//   handleCancellation() {
//     this.setState('CANCELLED');
//   }
//
//   async cancel() {
//     this.setState('CANCELLING');
//     return await this.#awaitState('CANCELLED');
//   }
//
//   #normalizeState(state: OperationState | OperationStateName): OperationState {
//     if (typeof state === 'string') {
//       return Operation.state[state];
//     }
//     return state;
//   }
//
//   #awaitState(targetState: OperationState | OperationStateName) {
//     targetState = this.#normalizeState(targetState);
//     let currentState = this.state;
//     if (
//       currentState >= targetState &&
//       currentState < Operation.state.CANCELLING
//     ) {
//       return Promise.resolve();
//     }
//     if (
//       targetState < Operation.state.CANCELLING &&
//       currentState >= Operation.state.CANCELLING
//     ) {
//       // We're trying to await a success state, but it won't ever happen
//       // because we've already switched to a cancellation path.
//       return Promise.reject(new Error('Task is cancelling or cancelled'));
//     }
//     return new Promise<void>((resolve, reject) => {
//       let disposable = this.onDidChangeState(({ state }) => {
//         // let stateValue = NodeProcessTask.state[state];
//         if (state < targetState) return;
//         disposable.dispose();
//         if (state >= Operation.state.CANCELLING) {
//           // We're in a cancellation state. If that's what we wanted, great!
//           if (targetState >= Operation.state.CANCELLING) {
//             return resolve();
//           } else {
//             // Otherwise we won't ever reach the desired state, so we should
//             // reject.
//             return reject();
//           }
//         }
//
//         // If we get this far, it means that (a) both the current state and the
//         // target state are along the happy path, and (b) the current state is
//         // equal to or greater than the target state. That means we should
//         // fulfill the promise!
//         return resolve();
//       });
//     });
//   }
// }
