export default Switchboard;
/**
 * Register callbacks and construct `Promise`s to wait for the next occurrence
 * of specific events that occur throughout the data refresh and rendering
 * cycle.
 */
declare class Switchboard {
    promises: Map<any, any>;
    emitter: Emitter<{
        [key: string]: any;
    }, {}>;
    /**
     * Invoke a callback each time that a desired event is observed. Return a
     * Disposable that can be used to unsubscribe from events.
     *
     * In general, you should use the more specific `onDidXyz` methods.
     */
    onDid(eventName: any, callback: any): import("event-kit").Disposable;
    /**
     * Indicate that a named event has been observed, firing any callbacks and
     * resolving any Promises that were created for this event. Optionally
     * provide a payload with more information.
     *
     * In general, you should prefer the more specific `didXyz()` methods.
     */
    did(eventName: any, payload: any): void;
    /**
     * Retrieve a `Promise` that will be resolved the next time a desired event
     * is observed.
     *
     * In general, you should prefer the more specific `getXyzPromise()` methods.
     */
    getPromise(eventName: any): any;
}
import { Emitter } from 'event-kit';
