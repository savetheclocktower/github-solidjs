import { createSignal, mergeProps, onMount } from 'solid-js';
import ModelObserver from '../models/model-observer';

// model: PropTypes.shape({
//   onDidUpdate: PropTypes.func.isRequired,
// }),
// fetchData: PropTypes.func.isRequired,
// fetchParams: PropTypes.arrayOf(PropTypes.any),
// children: PropTypes.func.isRequired,

export default function ObserveModel (rawProps) {
  const props = mergeProps({
    fetchParams: []
  }, rawProps);

  const [data, setData] = createSignal(null);
  let mounted = false;

  const fetchData = (model) => {
    props.fetchData(model, ...props.fetchParams);
  };

  const didUpdate = () => {
    if (mounted) {
      let data = observer.getActiveModelData();
      setData(data);
    }
  };

  onMount(() => mounted = true);

  const observer = new ModelObserver({ fetchData, didUpdate });

  // Single child to `ObserveModel` must be a function.
  return (
    props.children(data)
  );
}
