import { Disposable } from 'atom';
import { Accessor } from "solid-js";
export declare function useModelValue<M, T>(source: () => M, get: (model: M) => T, subscribe: (model: M, onChange: () => void) => Disposable): Accessor<T>;
