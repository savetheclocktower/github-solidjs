import State from './state';
/**
 * The package is being cleaned up or the context is being disposed some other
 * way.
 */
export default class Destroyed extends State {
    start(): Promise<void>;
    hasDirectory(): boolean;
    isDestroyed(): boolean;
    destroy(): Promise<void>;
}
