'use strict';

function IssueishDetailItemView(_props) {
  // TODO
  return null;
}
class IssueishDetailItem {
  static buildURI({
    host,
    owner,
    repo,
    number,
    workdir
  }) {
    const encodeOptionalParam = param => param ? encodeURIComponent(param) : '';
    return 'atomx-github-solidjs://issueish/' + encodeURIComponent(host) + '/' + encodeURIComponent(owner) + '/' + encodeURIComponent(repo) + '/' + encodeURIComponent(number) + '?workdir=' + encodeOptionalParam(workdir);
  }
}
IssueishDetailItem.URI_PATTERN = 'atomx-github-solidjs://issueish/{host}/{owner}/{repo}/{issueishNumber}?workdir={workingDirectory}';
IssueishDetailItem.View = IssueishDetailItemView;

module.exports = IssueishDetailItem;
