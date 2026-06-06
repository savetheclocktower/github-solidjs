import { Disposable } from 'event-kit';

export type AbstractModel = {
  onDidUpdate(callback: () => unknown): Disposable;
};

export default class ModelObserver<
  TModel extends AbstractModel = AbstractModel,
  TData extends unknown = unknown
> {
  fetchData: (model: TModel) => Promise<TData | null>;
  didUpdate: (model: TModel | null, modelData: TData | null) => unknown;

  activeModel: TModel | null = null;
  activeModelData: TData | null = null;
  activeModelUpdateSubscription: Disposable | null = null;

  inProgress: boolean = false;
  pending: boolean = false;

  lastFetchDataPromise?: Promise<TData | null>;
  lastModelDataRefreshPromise?: Promise<void>;

  constructor({
    fetchData,
    didUpdate
  }: {
    fetchData?: (model: TModel) => Promise<TData>;
    didUpdate?: (model: TModel | null, modelData: TData | null) => unknown;
  }) {
    // console.log('[ModelOberver] new', fetchData, didUpdate);
    this.fetchData = fetchData || (() => Promise.resolve(null));
    this.didUpdate = didUpdate || (() => {});
    this.activeModel = null;
    this.activeModelData = null;
    this.activeModelUpdateSubscription = null;
  }

  setActiveModel(model: TModel | null) {
    if (model !== this.activeModel) {
      if (this.activeModelUpdateSubscription) {
        this.activeModelUpdateSubscription.dispose();
        this.activeModelUpdateSubscription = null;
      }
      this.activeModel = model;
      this.activeModelData = null;
      this.inProgress = false;
      this.pending = false;
      this.didUpdate(model, null);
      if (model) {
        this.activeModelUpdateSubscription = model.onDidUpdate(() =>
          this.refreshModelData(model)
        );
        return this.refreshModelData(model);
      }
    }
    return null;
  }

  refreshModelData(model: TModel | null = this.activeModel) {
    // console.log('[ModelObserver] refreshModelData:', model, this.inProgress);
    if (this.inProgress) {
      this.pending = true;
      return null;
    }
    if (!model) return null;
    this.lastModelDataRefreshPromise = this._refreshModelData(model);
    return this.lastModelDataRefreshPromise;
  }

  async _refreshModelData(model: TModel) {
    try {
      this.inProgress = true;
      const fetchDataPromise = this.fetchData(model);
      this.lastFetchDataPromise = fetchDataPromise;
      const modelData = await fetchDataPromise;
      // Since we re-fetch immediately when the model changes, we need to
      // ensure a fetch for an old active model does not trample the newer
      // fetch for the newer active model.
      if (fetchDataPromise === this.lastFetchDataPromise) {
        this.activeModel = model;
        this.activeModelData = modelData;
        this.didUpdate(model, modelData);
      }
    } catch (err) {
      console.error('[ModelObserver] Error:');
      console.error(err);
      throw err;
    } finally {
      this.inProgress = false;
      if (this.pending) {
        this.pending = false;
        this.refreshModelData();
      }
    }
  }

  getActiveModel() {
    return this.activeModel;
  }

  getActiveModelData() {
    return this.activeModelData;
  }

  getLastModelDataRefreshPromise() {
    return this.lastModelDataRefreshPromise;
  }

  hasPendingUpdate() {
    return this.pending;
  }

  async getNewestModelData() {
    await this.lastFetchDataPromise;
    return this.activeModelData;
  }

  destroy() {
    this.activeModelUpdateSubscription?.dispose();
  }
}
