function IssueishDetailItemView (_props) {
  // TODO
  return null
}

export default class IssueishDetailItem {
  static URI_PATTERN = 'atomx-github-solidjs://issueish/{host}/{owner}/{repo}/{issueishNumber}?workdir={workingDirectory}';

  static buildURI(
    { host, owner, repo, number, workdir }: {
      host: string,
      owner: string,
      repo: string,
      number: number,
      workdir?: string
    }
  ) {
    const encodeOptionalParam = param => (param ? encodeURIComponent(param) : '');

    return 'atomx-github-solidjs://issueish/' +
      encodeURIComponent(host) + '/' +
      encodeURIComponent(owner) + '/' +
      encodeURIComponent(repo) + '/' +
      encodeURIComponent(number) +
      '?workdir=' + encodeOptionalParam(workdir);
  }

  static View = IssueishDetailItemView;
}
