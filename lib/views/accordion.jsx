// import Octicon from '../atom/octicon';
import { createSignal, mergeProps, Show, splitProps } from 'solid-js';
import { Dynamic } from 'solid-js/web';

const FUNC_NULL = () => null;
const FUNC_EMPTY = () => {};

// leftTitle: PropTypes.string.isRequired,
// rightTitle: PropTypes.string,
// results: PropTypes.arrayOf(PropTypes.any).isRequired,
// total: PropTypes.number.isRequired,
// isLoading: PropTypes.bool.isRequired,
// loadingComponent: PropTypes.func,
// emptyComponent: PropTypes.func,
// moreComponent: PropTypes.func,
// reviewsButton: PropTypes.func,
// onClickItem: PropTypes.func,
// children: PropTypes.func.isRequired,
export default function Accordion(rawProps) {
  const props = mergeProps({
    loadingComponent: FUNC_NULL,
    emptyComponent: FUNC_NULL,
    moreComponent: FUNC_NULL,
    reviewsButton: FUNC_NULL,
    onClickItem: FUNC_EMPTY
  }, rawProps)
  let [expanded, setExpanded] = createSignal(true);

  let content = () => {
    if (props.isLoading()) {
      return <Dynamic component={props.loadingComponent} />;
    } else if (props.results.length === 0) {
      return <Dynamic component={props.emptyComponent} />;
    } else if (!expanded()) {
      return null;
    }

    return (
      <>
        <ul class="github-Accordion-list">
          {props.results.map((item) => {
            return (
              <li class="github-Accordion-listItem"
                onClick={[props.onClickItem, item]}>
                {props.children(item)}
              </li>
            )
          })}
        </ul>
        <Show
          when={props.results().length < props.total()}
        >
          <Dynamic component={props.moreComponent} />
        </Show>
      </>
    );
  };

  const toggle = (event) => {
    event.preventDefault();
    setExpanded(expanded => !expanded);
  };

  let [headerProps] = splitProps(props, ['leftTitle', 'rightTitle', 'reviewsButton']);

  return (
    <details class="github-Accordion" open={expanded()}>
      <summary class="github-Accordion-header" onClick={toggle}>
        <Header {...headerProps} />
      </summary>
      <main class="github-Accordion-content">
        {content()}
      </main>
    </details>
  )
}

function Header ({
  leftTitle,
  rightTitle,
  reviewsButton
}) {
  return (
    <>
      <span class="github-Accordion--leftTitle">{leftTitle}</span>
      <Show
        when={!!rightTitle}
      >
        <span class="github-Accordion--rightTitle">{rightTitle}</span>
      </Show>
      {reviewsButton()}
    </>
  );
}
