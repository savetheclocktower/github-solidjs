declare class ActionPipeline {
    actionKey: symbol;
    middleware: Array<{
        name: string;
        fn: () => any;
    }>;
    constructor(actionKey: any);
    run(fn: any, repository: any, ...args: unknown[]): any;
    addMiddleware(name: any, fn: any): void;
}
export default class ActionPipelineManager {
    pipelines: Map<symbol, ActionPipeline>;
    actionKeys: Record<string, symbol>;
    constructor({ actionNames }?: {
        actionNames?: never[] | undefined;
    });
    getPipeline(actionKey: symbol): ActionPipeline;
}
declare class NullActionPipeline extends ActionPipeline {
    run(fn: any, _repository: any, ...args: unknown[]): any;
    addMiddleware(): void;
}
declare class NullActionPipelineManager extends ActionPipelineManager {
    getPipeline(): NullActionPipeline;
}
export declare function getNullActionPipelineManager(): NullActionPipelineManager;
export {};
