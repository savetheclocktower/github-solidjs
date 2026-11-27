import { Tabs } from '@ark-ui/solid/tabs';
import cx from 'classnames';
import { ComponentProps, mergeProps, splitProps } from 'solid-js';

/**
 * Returns `props` with its `onKeyDown` and `onKeyUp` handlers renamed to
 * `on:keydown` and `on:keyup`, staying reactive.
 *
 * Solid delegates `onKeyDown` handlers that arrive through spread props to a
 * listener on `document`. In Pulsar they never run: Pulsar's keymap handles
 * every keystroke from its own listener on `document` and stops it there.
 * `on:` is Solid's documented way to attach a handler to its element instead.
 */
export function attachKeyHandlersDirectly(props: Record<string, any>) {
  let [keys, rest] = splitProps(props, ['onKeyDown', 'onKeyUp']);
  return mergeProps(rest, {
    get 'on:keydown'() {
      return keys.onKeyDown;
    },
    get 'on:keyup'() {
      return keys.onKeyUp;
    }
  });
}

/**
 * Ark's `Tabs.List`, adapted to Pulsar.
 *
 * Ark's keyboard navigation (arrows, Home, End) is a key handler on the list,
 * which Ark passes as a spread `onKeyDown`; see `attachKeyHandlersDirectly`.
 * `native-key-bindings` keeps Pulsar from also dispatching `core:move-*` for
 * the arrow keys the list handles.
 */
export function TabList(props: ComponentProps<typeof Tabs.List>) {
  let [local, rest] = splitProps(props, ['class']);
  return (
    <Tabs.List
      {...rest}
      asChild={(listProps) => (
        <div
          {...attachKeyHandlersDirectly(
            listProps({ class: cx(local.class, 'native-key-bindings') })
          )}
        />
      )}
    />
  );
}
