import { createSignal, mergeProps, onCleanup, onMount, type JSX } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import moment from 'moment';
import cx from 'classnames';

moment.defineLocale('en-shortdiff', {
  parentLocale: 'en',
  relativeTime: {
    future: 'in %s',
    past: '%s ago',
    s: 'Now',
    ss: '<1m',
    m: '1m',
    mm: '%dm',
    h: '1h',
    hh: '%dh',
    d: '1d',
    dd: '%dd',
    M: '1M',
    MM: '%dM',
    y: '1y',
    yy: '%dy',
  },
});
moment.locale('en');

function getTimeDisplay(time, now, style) {
  let m = moment(time);
  if (style === 'short') {
    m.locale('en-shortdiff');
    return m.from(now, true);
  } else {
    let diff = m.diff(now, 'months', true);
    if (Math.abs(diff) <= 1) {
      m.locale('en');
      return m.from(now);
    } else {
      let format = m.format('MMM Do, YYYY');
      return `on ${format}`;
    }
  }
};

// time: PropTypes.any.isRequired,
// type: PropTypes.oneOfType([
//   PropTypes.string,
//   PropTypes.func,
// ]),
// displayStyle: PropTypes.oneOf(['short', 'long']),
interface TimeAgoProps {
  type: string | (() => JSX.Element);
  time: string | Date;
  title: string;
  displayStyle: 'short' | 'long';
  class?: string;
}
export default function TimeAgo (rawProps: TimeAgoProps) {
  let props = mergeProps({
    type: 'span',
    displayStyle: 'long'
  }, rawProps);

  let [key, setKey] = createSignal(0);
  let timer: ReturnType<typeof setTimeout> | undefined;

  // Force it to re-compute the time every minute.
  onMount(() => {
    timer = setInterval(() => {
      setKey(prev => prev + 1);
    }, 60000);
  });

  onCleanup(() => clearInterval(timer));

  let display = () => getTimeDisplay(props.time, moment(), props.displayStyle);
  let classNames = () => cx('timeago', props.class);

  return (
    <Dynamic key={key} component={props.type} title={props.time} className={classNames()}>
      {display}
    </Dynamic>
  );
}
