import { Show } from 'solid-js';
import Octicon from '../atom/octicon';
import { buildStatusFromStatusContext, StatusContextName } from '../models/build-status';


// context: PropTypes.shape({
//   context: PropTypes.string.isRequired,
//   description: PropTypes.string,
//   state: PropTypes.string.isRequired,
//   targetUrl: PropTypes.string,
// }).isRequired,

interface BarePrStatusContextViewProps {
  context: {
    context: string;
    state: StatusContextName;
    description?: string;
    targetUrl?: string;
  };
};

export function BarePrStatusContextView(props: BarePrStatusContextViewProps) {
  const status = () => {
    return buildStatusFromStatusContext({ state: props.context.state });
  };

  return (
    <li class="github-PrStatuses-list-item">
      <span class="github-PrStatuses-list-item-icon">
        <Octicon icon={status().icon} class={`github-PrStatuses--${status().classSuffix}`} />
      </span>
      <span class="github-PrStatuses-list-item-context">
        <strong>{props.context.context}</strong>
        {props.context.description}
      </span>
      <Show when={!!props.context.targetUrl}>
        <span class="github-PrStatuses-list-item-details-link">
          <a href={props.context.targetUrl}>Details</a>
        </span>
      </Show>
    </li>
  );
}

// TODO: Container?
