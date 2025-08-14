import { Emitter } from 'event-kit';

import { autobind } from '../helpers';
// import ChangedFileContainer from '../containers/changed-file-container';
// import RefHolder from '../models/ref-holder';

function ChangedFileItemView (_props) {
  // TODO
  return null;
}

const ChangedFileItem = {
  is(item) {
    // TODO: How do we detect whether an arbitrary pane item matches this? We
    // should consider extending a base class instead of building a static
    // object here.
    return false;
  },
  URI_PATTERN: 'atomx-github-solidjs://file-patch/{relPath...}?workdir={workingDirectory}&stagingStatus={stagingStatus}',
  buildURI (relPath, workingDirectory, stagingStatus) {
    return 'atomx-github-solidjs://file-patch/' +
      encodeURIComponent(relPath) +
      `?workdir=${encodeURIComponent(workingDirectory)}` +
      `&stagingStatus=${encodeURIComponent(stagingStatus)}`;
  },
  View: ChangedFileItemView
};

export default ChangedFileItem;
