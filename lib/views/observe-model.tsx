import { createSignal, JSX, mergeProps, onMount } from 'solid-js';

import ModelObserver, { AbstractModel } from '../models/model-observer';

// Type inference _might_ work here? But I'm not too concerned about it either
// way.
interface ObserveModelProps<
  TModel extends AbstractModel = AbstractModel,
  TData extends unknown = unknown,
  TOtherParams extends Array<unknown> = never[]
> {
  model: TModel;
  fetchData(model: TModel, ...other: TOtherParams): Promise<TData>;
  fetchParams?: TOtherParams;
  children(data: TData): JSX.Element;
}
export default function ObserveModel<
  TModel extends AbstractModel = AbstractModel,
  TData extends unknown = unknown
  // TOtherParams extends Array<unknown> = unknown[]
>(rawProps: ObserveModelProps) {
  const props = mergeProps(
    {
      fetchParams: []
    },
    rawProps
  );

  const [data, setData] = createSignal<TData | null>(null);
  let mounted = false;

  const fetchData = (model: TModel) => {
    return props.fetchData(model, ...props.fetchParams) as Promise<TData>;
  };

  const didUpdate = () => {
    if (mounted) {
      let data = observer.getActiveModelData();
      // TODO: Why are the types awful here?
      setData((_) => data);
    }
  };

  onMount(() => (mounted = true));

  const observer = new ModelObserver<TModel, TData>({ fetchData, didUpdate });

  // Single child to `ObserveModel` must be a function.
  return props.children(data);
}
