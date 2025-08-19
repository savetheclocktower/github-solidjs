import { Disposable } from 'atom';

export type AbstractModel = {
  onDidUpdate(callback: (newData) => unknown ): Disposable
}

export default class ModelObserver<
  TModel extends AbstractModel = AbstractModel,
  TData extends unknown = unknown
> {

  fetchData: (model: TModel) => Promise<TData | null>;
  didUpdate: (model: TModel) => unknown;

  activeModel: TModel | null = null;
  activeModelData: TData | null = null;
  activeModelUpdateSubscription: Disposable | null = null;

  inProgress: boolean = false;
  pending: boolean = false;

  lastFetchDataPromise?: Promise<TData | null>;
  lastModelDataRefreshPromise?: Promise<void>;

  constructor(
    { fetchData, didUpdate }: {
      fetchData?: (model: TModel) => Promise<TData>,
      didUpdate?: (model: TModel) => unknown
    }
  ) {
    console.log('[ModelOberver] new', fetchData, didUpdate);
    this.fetchData = fetchData || (() => Promise.resolve(null));
    this.didUpdate = didUpdate || (() => {});
    this.activeModel = null;
    this.activeModelData = null;
    this.activeModelUpdateSubscription = null;
  }

  setActiveModel(model) {
    if (model !== this.activeModel) {
      if (this.activeModelUpdateSubscription) {
        this.activeModelUpdateSubscription.dispose();
        this.activeModelUpdateSubscription = null;
      }
      this.activeModel = model;
      this.activeModelData = null;
      this.inProgress = false;
      this.pending = false;
      this.didUpdate(model);
      if (model) {
        this.activeModelUpdateSubscription = model.onDidUpdate(() => this.refreshModelData(model));
        return this.refreshModelData(model);
      }
    }
    return null;
  }

  refreshModelData(model = this.activeModel) {
    console.log('[ModelObserver] refreshModelData:', model, this.inProgress);
    if (this.inProgress) {
      this.pending = true;
      return null;
    }
    this.lastModelDataRefreshPromise = this._refreshModelData(model);
    return this.lastModelDataRefreshPromise;
  }

  async _refreshModelData(model) {
    console.log('[ModelObserver][?!?] _refreshModelData:', model, performance.now());
    try {
      this.inProgress = true;
      // await wait(2000);
      const fetchDataPromise = this.fetchData(model);
      this.lastFetchDataPromise = fetchDataPromise;
      console.log('[ModelObserver][?!?] awaiting…');
      const modelData = await fetchDataPromise;
      console.log('[ModelObserver][?!?] model data is now:', modelData, 'for model:', model);
      // Since we re-fetch immediately when the model changes,
      // we need to ensure a fetch for an old active model
      // does not trample the newer fetch for the newer active model.
      if (fetchDataPromise === this.lastFetchDataPromise) {
        this.activeModel = model;
        this.activeModelData = modelData;
        this.didUpdate(model);
      }
      console.log('[GitHub!?] Done refreshing:', model, performance.now(), modelData);
    } catch (err) {
      console.error('[ModelObserver] ERROR:');
      console.error(err);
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

  async getNewestModelData () {
    await this.lastFetchDataPromise;
    return this.activeModelData;
  }

  destroy() {
    this.activeModelUpdateSubscription?.dispose();
  }
}
