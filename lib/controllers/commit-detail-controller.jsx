import { createSignal } from 'solid-js';
import CommitDetailView from '../views/commit-detail-view';

export default function CommitDetailController (props) {

  const isCollapsible = () => props.commit.isBodyLong();
  const [open, setOpen] = createSignal(!props.commit.isBodyLong());

  const toggleMessage = () => setOpen(!open);

  return (
    <CommitDetailView
      messageCollapsible={isCollapsible()}
      messageOpen={open}
      toggleMessage={toggleMessage}
      {...props}
    />
  );

}
