import { Workspace } from 'atom';
import { shell } from 'electron';
import { For } from 'solid-js';

import BranchSet from '../models/branch-set';
import { Endpoint } from '../models/endpoint';
import Issueish from '../models/issueish';
import { AbstractRemote } from '../models/remote';
import RemoteSet from '../models/remote-set';
import Search from '../models/search';

import CurrentPullRequestContainer from '../containers/current-pull-request-container';
import IssueishSearchContainer from '../containers/issueish-search-container';
// import IssueishSearchContainer from '../containers/issueish-search-container';
import { GithubRepository } from '../containers/remote-container';

import IssueishDetailItem from '../items/issueish-detail-item';
import ReviewsItem from '../items/reviews-item';
import Console from '../utils/console';

const DEBUG = true;
const CONSOLE = new Console('[IssueishSearchesController]', { enabled: DEBUG });

interface IssueishSearchesControllerProps {
  repository: GithubRepository;

  // Connection
  endpoint: Endpoint;
  token: string;

  // Atom environment
  workspace: Workspace;

  // Repository model attributes
  workingDirectory?: string;
  remote: AbstractRemote;
  remotes: RemoteSet;
  branches: BranchSet;
  aheadCount?: number;
  pushInProgress: boolean;

  // Actions
  onCreatePr(): void;
}

export default function IssueishSearchesController(
  props: IssueishSearchesControllerProps
) {
  const searches = () => [
    Search.inRemote(props.remote, 'Open pull requests', 'type:pr state:open')
  ];

  const onOpenReviews = (issueish: Issueish) => {
    const uri = ReviewsItem.buildURI({
      host: props.endpoint.getHost(),
      owner: props.remote.getOwner() ?? '',
      repo: props.remote.getRepo() ?? '',
      number: String(issueish.getNumber()),
      workdir: props.workingDirectory ?? ''
    });
    return props.workspace.open(uri);
  };

  const onOpenSearch = async (search: Search) => {
    let searchUrl = search.getWebURL(props.remote);
    await shell.openExternal(searchUrl);
  };

  const onOpenIssueish = (issueish: Issueish) => {
    CONSOLE.log('onOpenIssueish:', issueish);
    return props.workspace.open(
      IssueishDetailItem.buildURI({
        host: props.endpoint.getHost(),
        owner: props.remote.getOwner()!,
        repo: props.remote.getRepo()!,
        number: issueish.getNumber(),
        workdir: props.workingDirectory
      }),
      { pending: true, searchAllPanes: true }
    );
  };

  return (
    <div class="github-IssueishSearch">
      <CurrentPullRequestContainer
        repository={props.repository}
        token={props.token}
        endpoint={props.endpoint}
        remote={props.remote}
        remotes={props.remotes}
        branches={props.branches}
        aheadCount={props.aheadCount}
        pushInProgress={props.pushInProgress}
        workspace={props.workspace}
        workingDirectory={props.workingDirectory}
        onOpenIssueish={onOpenIssueish}
        onOpenReviews={onOpenReviews}
        onCreatePr={props.onCreatePr}
      />
      <For each={searches()}>
        {(search) => (
          <IssueishSearchContainer
            token={props.token}
            endpoint={props.endpoint}
            search={search}
            onOpenIssueish={onOpenIssueish}
            onOpenSearch={onOpenSearch}
            onOpenReviews={onOpenReviews}
          />
        )}
      </For>
    </div>
  );
}
