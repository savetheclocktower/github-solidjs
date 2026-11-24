import { JSX } from 'solid-js';
import { AbstractModel } from '../models/model-observer';
interface ObserveModelProps<TModel extends AbstractModel = AbstractModel, TData = unknown, TOtherParams extends Array<unknown> = never[]> {
    model: TModel;
    fetchData(model: TModel, ...other: TOtherParams): Promise<TData>;
    fetchParams?: TOtherParams;
    children(data: TData): JSX.Element;
}
export default function ObserveModel<TModel extends AbstractModel = AbstractModel, TData = unknown, TOtherParams extends Array<unknown> = unknown[]>(rawProps: ObserveModelProps<TModel, TData, TOtherParams>): JSX.Element;
export {};
