import { Disposable } from 'atom';
export type AbstractModel = {
    onDidUpdate(callback: (newData: any) => unknown): Disposable;
};
export default class ModelObserver<TModel extends AbstractModel = AbstractModel, TData extends unknown = unknown> {
    fetchData: (model: TModel) => Promise<TData | null>;
    didUpdate: (model: TModel) => unknown;
    activeModel: TModel | null;
    activeModelData: TData | null;
    activeModelUpdateSubscription: Disposable | null;
    inProgress: boolean;
    pending: boolean;
    lastFetchDataPromise?: Promise<TData | null>;
    lastModelDataRefreshPromise?: Promise<void>;
    constructor({ fetchData, didUpdate }: {
        fetchData?: (model: TModel) => Promise<TData>;
        didUpdate?: (model: TModel) => unknown;
    });
    setActiveModel(model: any): Promise<void> | null;
    refreshModelData(model?: TModel | null): Promise<void> | null;
    _refreshModelData(model: any): Promise<void>;
    getActiveModel(): TModel | null;
    getActiveModelData(): TData | null;
    getLastModelDataRefreshPromise(): Promise<void> | undefined;
    hasPendingUpdate(): boolean;
    getNewestModelData(): Promise<TData | null>;
    destroy(): void;
}
