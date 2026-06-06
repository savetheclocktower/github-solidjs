import Repository from './models/repository';
export type NextFn<T = unknown, P extends unknown[] = unknown[]> = (next: NextFn<T, P> | null, ...args: P) => T;
declare class ActionPipeline {
    actionKey: symbol;
    middleware: Array<{
        name: string;
        fn: (next: NextFn | null, ...args: unknown[]) => unknown;
    }>;
    constructor(actionKey: symbol);
    run<T = unknown, P extends unknown[] = unknown[]>(fn: (...args: P) => T, repository: Repository, ...args: P): T;
    addMiddleware<T = unknown, P extends unknown[] = unknown[]>(name: string, fn: (next: NextFn<T, P>, ...args: P) => T): void;
}
export default class ActionPipelineManager {
    pipelines: Map<symbol, ActionPipeline>;
    actionKeys: Record<string, symbol>;
    constructor({ actionNames }?: {
        actionNames?: string[];
    });
    getPipeline(actionKey: symbol): ActionPipeline;
}
declare class NullActionPipeline extends ActionPipeline {
    run<T = unknown, P extends unknown[] = unknown[]>(fn: (...args: P) => T, _repository: Repository, ...args: P): T;
    addMiddleware(): void;
}
declare class NullActionPipelineManager extends ActionPipelineManager {
    getPipeline(): NullActionPipeline;
}
export declare function getNullActionPipelineManager(): NullActionPipelineManager;
export {};
