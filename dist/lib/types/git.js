'use strict';

const GitStagingStatus = {
  is(value) {
    if (typeof value !== 'string') return false;
    return value === 'staged' || value === 'unstaged';
  }
};
const GitStagingStatusCallback = {
  /** Tests whether a value is a  */
  is(value) {
    return typeof value === 'function' && value.length === 0;
  }
};

exports.GitStagingStatus = GitStagingStatus;
exports.GitStagingStatusCallback = GitStagingStatusCallback;
