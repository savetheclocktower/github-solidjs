import { JSX } from 'solid-js';
type StatusDonutChartProps = {
    pending?: number;
    failure?: number;
    success?: number;
} & JSX.HTMLAttributes<HTMLDivElement>;
export default function StatusDonutChart(props: StatusDonutChartProps): JSX.Element;
export {};
