// import Octicon from '../atom/octicon';
import {
  Component,
  createSignal,
  For,
  JSX,
  mergeProps,
  Show,
  splitProps
} from 'solid-js';
import { Dynamic } from 'solid-js/web';

import { EMPTY_FUNCTION } from '../helpers';

const FUNC_NULL = () => null;

interface AccordionProps<TItemType = unknown> {
  leftTitle: string;
  rightTitle?: string;
  total: number;
  results: TItemType[];
  isLoading: boolean;

  loadingComponent: Component;
  moreComponent: Component;
  emptyComponent(...args: unknown[]): JSX.Element;
  reviewsButton: Component;
  onClickItem(item: unknown): Promise<object>;
  children(item: TItemType): JSX.Element;
}

export default function Accordion(rawProps: AccordionProps) {
  const props = mergeProps(
    {
      loadingComponent: FUNC_NULL,
      emptyComponent: FUNC_NULL,
      moreComponent: FUNC_NULL,
      reviewsButton: FUNC_NULL,
      onClickItem: EMPTY_FUNCTION
    },
    rawProps
  );
  let [expanded, setExpanded] = createSignal(true);

  let content = () => {
    if (props.isLoading) {
      return <Dynamic component={props.loadingComponent} />;
    } else if (props.results.length === 0) {
      return <Dynamic component={props.emptyComponent} />;
    } else if (!expanded()) {
      return null;
    }

    return (
      <>
        <ul class="github-Accordion-list">
          <For each={props.results}>
            {(item) => (
              <li
                class="github-Accordion-listItem"
                onClick={[props.onClickItem, item]}
              >
                {props.children(item)}
              </li>
            )}
          </For>
        </ul>
        <Show when={props.results.length < props.total}>
          <Dynamic component={props.moreComponent} />
        </Show>
      </>
    );
  };

  const toggle = (event: MouseEvent) => {
    event.preventDefault();
    setExpanded((expanded) => !expanded);
  };

  let [headerProps] = splitProps(props, [
    'leftTitle',
    'rightTitle',
    'reviewsButton'
  ]);

  return (
    <details class="github-Accordion" open={expanded()}>
      <summary class="github-Accordion-header" onClick={toggle}>
        <Header {...headerProps} />
      </summary>
      <main class="github-Accordion-content">{content()}</main>
    </details>
  );
}

interface HeaderProps {
  leftTitle: string;
  rightTitle?: string;
  reviewsButton: Component;
}

function Header(props: HeaderProps) {
  return (
    <>
      <span class="github-Accordion--leftTitle">{props.leftTitle}</span>
      <Show when={!!props.rightTitle}>
        <span class="github-Accordion--rightTitle">{props.rightTitle}</span>
      </Show>
      <Dynamic component={props.reviewsButton} />
    </>
  );
}
