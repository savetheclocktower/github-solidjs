import { For, mergeProps, splitProps } from 'solid-js';

export type Slice = {
  type: string;
  class: string;
  count: number;
};

interface DonutChartProps {
  baseOffset?: number;
  slices: Slice[];
}

export default function DonutChart(rawProps: DonutChartProps) {
  const props = mergeProps(
    {
      baseOffset: 25
    },
    rawProps
  );

  let [_, rest] = splitProps(props, ['slices', 'baseOffset']);

  const calculateArcs = (slices: Slice[]) => {
    let total = slices.reduce((acc, item) => acc + item.count, 0);
    let lengthSoFar = 0;

    return slices.map(({ count, ...others }) => {
      let piece = {
        length: (count / total) * 100,
        position: lengthSoFar,
        ...others
      };

      lengthSoFar += piece.length;
      return piece;
    });
  };

  let arcs = () => calculateArcs(props.slices);

  return (
    <svg {...rest}>
      <For each={arcs()}>
        {({ length, position, type, class: className }) => (
          <circle
            cx="21"
            cy="21"
            r="15.91549430918954"
            fill="transparent"
            class={`donut-ring-${type} ${className}`}
            path-length="100"
            stroke-width="3"
            stroke-dash-array={`${length} ${100 - length}`}
            stroke-dash-offset={`${100 - position + props.baseOffset}`}
          />
        )}
      </For>
    </svg>
  );
}
