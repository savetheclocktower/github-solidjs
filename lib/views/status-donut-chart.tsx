// status-donut-chart
import { JSX, splitProps } from 'solid-js';

import DonutChart from './donut-chart';

type StatusDonutChartProps = {
  pending?: number;
  failure?: number;
  success?: number;
} & JSX.HTMLAttributes<HTMLDivElement>;

const STATUSES: Array<keyof StatusDonutChartProps> = [
  'pending',
  'failure',
  'success'
];

type StatusSlice = {
  type: keyof StatusDonutChartProps;
  class: string;
  count: number;
};

export default function StatusDonutChart(props: StatusDonutChartProps) {
  let [_, rest] = splitProps(props, ['pending', 'failure', 'success']);

  let slices = () => {
    let result: StatusSlice[] = [];
    for (let type of STATUSES) {
      let count = props[type] ?? 0;
      if (count > 0) result.push({ type, class: type, count });
    }
    return result;
  };

  return <DonutChart {...rest} slices={slices()} />;
}
