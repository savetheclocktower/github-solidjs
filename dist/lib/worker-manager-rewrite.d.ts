declare class AbortedError extends Error {
    name: string;
    static is(item: unknown): item is AbortedError;
}
/**
 * Maintain a "pool" of a given resource.
 *
 * The pool may have a fixed maximum size. Consumers can "check out" items from
 * the pool for a while; when they're done, they return them to the pool.
 *
 * If, at a given moment of need, there are no available items in the pool, a
 * new item will be created… unless the pool is already at its maximum size, in
 * which case the eager consumer will have to wait. Tasks waiting for free
 * items will queue up in the order they were called and will receive each item
 * when it becomes ready.
 */
export default class Pool<T> {
    #private;
    static AbortedError: typeof AbortedError;
    /**
     * Construct a `Pool`.
     *
     * @param creatorFn A function that will create a copy of a resource. May go
     *   async if necessary.
     * @param options.maximumSize The maximum number of items allowed in the
     *   pool.
     */
    constructor(creatorFn: () => T | Promise<T>, { maximumSize }?: {
        maximumSize?: number;
    });
    /**
     * Use an item from the pool.
     *
     * Accepts one asynchronous function. The given function should have one
     * argument (the item in the pool it will be using) and its return value will
     * be the return value of this function.
     *
     * If all pool items are currently in use, this method will try to create a
     * new item. If it can't, it will wait until the next item becomes available.
     *
     * There is no timeout behavior; if you want timeout functionality, please
     * compose this function via {@link Promise.race}.
     *
     * You may, however, pass in an {@link AbortSignal} if you want the ability
     * to cancel the operation. The signal will also be available to you as the
     * second parameter of your handler just in case you're able to interrupt the
     * work you're doing when the signal aborts.
     *
     * Keep in mind, though, that aborting will generate an exception that you
     * should catch or otherwise handle.
     */
    use<R>(fn: (item: T, signal?: AbortSignal) => R, { signal }?: {
        signal?: AbortSignal;
    }): Promise<R>;
}
export {};
