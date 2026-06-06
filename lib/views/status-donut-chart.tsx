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
  let slices = STATUSES.reduce<StatusSlice[]>((acc, type) => {
    let count = props[type] ?? 0;
    if (count > 0) {
      acc.push({ type, class: type, count });
    }
    return acc;
  }, []);

  return <DonutChart {...rest} slices={slices} />;
}
