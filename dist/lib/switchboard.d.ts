import { Disposable, Emitter } from 'event-kit';
declare const EVENT_NAMES: readonly ["UpdateRepository", "BeginStageOperation", "FinishStageOperation", "ChangePatch", "ScheduleActiveContextUpdate", "BeginActiveContextUpdate", "FinishActiveContextUpdate", "FinishRender", "FinishContextChangeRender", "FinishRepositoryRefresh"];
type EventName = (typeof EVENT_NAMES)[number];
type Callback = (payload: any) => void;
type GeneratedMethods = {
    [E in EventName as `did${E}`]: (payload?: unknown) => void;
} & {
    [E in EventName as `get${E}Promise`]: () => Promise<unknown>;
} & {
    [E in EventName as `onDid${E}`]: (callback: Callback) => Disposable;
};
interface Switchboard extends GeneratedMethods {
}
/**
 * Register callbacks and construct `Promise`s to wait for the next occurrence
 * of specific events that occur throughout the data refresh and rendering
 * cycle.
 */
declare class Switchboard {
    promises: Map<string, Promise<unknown>>;
    emitter: Emitter<{
        [key: string]: any;
    }, {}>;
    /**
     * Invoke a callback each time that a desired event is observed. Return a
     * Disposable that can be used to unsubscribe from events.
     *
     * In general, you should use the more specific `onDidXyz` methods.
     */
    onDid(eventName: string, callback: Callback): Disposable;
    /**
     * Indicate that a named event has been observed, firing any callbacks and
     * resolving any Promises that were created for this event. Optionally
     * provide a payload with more information.
     *
     * In general, you should prefer the more specific `didXyz()` methods.
     */
    did(eventName: string, payload?: unknown): void;
    /**
     * Retrieve a `Promise` that will be resolved the next time a desired event
     * is observed.
     *
     * In general, you should prefer the more specific `getXyzPromise()` methods.
     */
    getPromise(eventName: string): Promise<unknown>;
}
export default Switchboard;
