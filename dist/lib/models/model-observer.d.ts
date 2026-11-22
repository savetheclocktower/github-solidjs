import { Disposable } from 'event-kit';
export type AbstractModel = {
    onDidUpdate(callback: () => unknown): Disposable;
};
export default class ModelObserver<TModel extends AbstractModel = AbstractModel, TData extends unknown = unknown> {
    fetchData: (model: TModel) => Promise<TData | null>;
    didUpdate: (model: TModel | null, modelData: TData | null) => unknown;
    activeModel: TModel | null;
    activeModelData: TData | null;
    activeModelUpdateSubscription: Disposable | null;
    inProgress: boolean;
    pending: boolean;
    lastFetchDataPromise?: Promise<TData | null>;
    lastModelDataRefreshPromise?: Promise<void>;
    constructor({ fetchData, didUpdate }: {
        fetchData?: (model: TModel) => Promise<TData>;
        didUpdate?: (model: TModel | null, modelData: TData | null) => unknown;
    });
    setActiveModel(model: TModel | null): Promise<void> | null;
    refreshModelData(model?: TModel | null): Promise<void> | null;
    _refreshModelData(model: TModel): Promise<void>;
    getActiveModel(): TModel | null;
    getActiveModelData(): TData | null;
    getLastModelDataRefreshPromise(): Promise<void> | undefined;
    hasPendingUpdate(): boolean;
    getNewestModelData(): Promise<TData | null>;
    destroy(): void;
}
