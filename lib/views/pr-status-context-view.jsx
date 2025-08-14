import Octicon from '../atom/octicon';
import { buildStatusFromStatusContext } from '../models/build-status';

export function BarePrStatusContextView({
  context: {
    context,
    description,
    state,
    targetUrl
  }
}) {
  let { icon, classSuffix } = buildStatusFromStatusContext({ state });

  return (
    <li class="github-PrStatuses-list-item">
      <span class="github-PrStatuses-list-item-icon">
        <Octicon icon={icon} class={`github-PrStatuses--${classSuffix()}`} />
      </span>
      <span class="github-PrStatuses-list-item-context">
        <strong>{context()}</strong>
        {description()}
      </span>
      <span class="github-PrStatuses-list-item-details-link">
        <a href={targetUrl()}>Details</a>
      </span>
    </li>
  );
}
