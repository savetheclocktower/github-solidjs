import { CommandRegistry, Config, TooltipManager, Workspace } from 'atom';
import { createEffect, createSignal, useContext } from 'solid-js';

import { PaneItemContext } from '../atom/pane-item';

import { getEndpoint } from '../models/endpoint';
import GithubLoginModel from '../models/github-login-model';
import Repository from '../models/repository';
import WorkdirContextPool from '../models/workdir-context-pool';

import ReviewsContainer from '../containers/reviews-container';

interface ReviewsItemViewProps {
  // Package models
  workdirContextPool: WorkdirContextPool;
  loginModel: GithubLoginModel;

  // Atom environment
  workspace: Workspace;
  config: Config;
  commands: CommandRegistry;
  tooltips: TooltipManager;
  confirm: typeof atom.confirm;

  // Action methods
  // TODO
}

interface ReviewsItemViewParams {
  host: string;
  owner: string;
  repo: string;
  number: number;
  workdir: string;
}

function ReviewsItemView(props: ReviewsItemViewProps) {
  const paneItemContextValue = useContext(PaneItemContext);
  if (!paneItemContextValue) {
    throw new Error('Must exist beneath a PaneItem component');
  }
  const { params, item } = paneItemContextValue;

  let derivedParams = (): ReviewsItemViewParams => {
    return {
      host: params.host,
      owner: params.owner,
      repo: params.repo,
      workdir: params.workdir,
      number: parseInt(params.number, 10)
    };
  };

  const title = () => `Reviews #${params.number}`;
  createEffect(() => {
    item?.setTitle(title());
  });

  const [initThreadId, setInitThreadId] = createSignal<string | null>(null);

  if (item) {
    item.jumpToThread = (id: string) => {
      if (initThreadId() === id) {
        setInitThreadId(null);
      }
      setInitThreadId(id);
    };
  }

  const repository = () => {
    if (params.workdir.length === 0) return Repository.absent();
    return props.workdirContextPool.add(params.workdir).getRepository();
  };

  const endpoint = () => getEndpoint(params.host);

  return (
    <ReviewsContainer
      endpoint={endpoint()}
      repository={repository()}
      initThreadID={initThreadId() ?? undefined}
      {...derivedParams()}
      {...props}
    />
  );
}

const ReviewsItem = {
  URI_PATTERN:
    'atom-github://reviews/{host}/{owner}/{repo}/{number}?workdir={workdir}',
  buildURI({ host, owner, repo, number, workdir }: Record<string, string>) {
    return (
      'atom-github://reviews/' +
      encodeURIComponent(host) +
      '/' +
      encodeURIComponent(owner) +
      '/' +
      encodeURIComponent(repo) +
      '/' +
      encodeURIComponent(number) +
      '?workdir=' +
      encodeURIComponent(workdir || '')
    );
  },
  OVERRIDES: {
    getDefaultLocation() {
      return 'right';
    },
    getPreferredWidth() {
      return 400;
    }
  },
  View: ReviewsItemView
};

export default ReviewsItem;
