import { createSignal } from 'solid-js';

import {
  CommitDetailContainerData,
  CommitDetailContainerProps
} from '../containers/commit-detail-container';

import CommitDetailView from '../views/commit-detail-view';

export type CommitDetailControllerProps = CommitDetailContainerProps &
  CommitDetailContainerData;

export default function CommitDetailController(
  props: CommitDetailControllerProps
) {
  const isCollapsible = () => props.commit.isBodyLong();
  const [open, setOpen] = createSignal(!props.commit.isBodyLong());
  const toggleMessage = () => setOpen((open) => !open);

  return (
    <CommitDetailView
      messageCollapsible={isCollapsible()}
      messageOpen={open()}
      toggleMessage={toggleMessage}
      {...props}
    />
  );
}
