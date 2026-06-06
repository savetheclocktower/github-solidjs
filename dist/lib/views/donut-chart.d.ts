export type Slice = {
    type: string;
    class: string;
    count: number;
};
interface DonutChartProps {
    baseOffset?: number;
    slices: Slice[];
}
export default function DonutChart(rawProps: DonutChartProps): import("solid-js").JSX.Element;
export {};
