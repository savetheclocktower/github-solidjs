import { CommandRegistry, Config, TooltipManager, Workspace } from 'atom';
import { splitProps } from 'solid-js';

import { getEndpoint } from '../models/endpoint';
import GithubLoginModel from '../models/github-login-model';
import Repository from '../models/repository';
import WorkdirContextPool from '../models/workdir-context-pool';

import ReviewsContainer from '../containers/reviews-container';

import ReviewsItem from './reviews-item';

export interface ReviewsItemViewProps {
  // Package models
  workdirContextPool: WorkdirContextPool;
  loginModel: GithubLoginModel;

  // Atom environment
  workspace: Workspace;
  config: Config;
  commands: CommandRegistry;
  tooltips: TooltipManager;
  confirm: typeof atom.confirm;
}

/** The view for a {@link ReviewsItem}. */
export default function ReviewsItemView(
  props: ReviewsItemViewProps & { item: ReviewsItem }
) {
  const [local, rest] = splitProps(props, ['item']);

  const repository = () =>
    local.item.workdir.length === 0
      ? Repository.absent()
      : props.workdirContextPool.add(local.item.workdir).getRepository();

  return (
    <ReviewsContainer
      {...rest}
      endpoint={getEndpoint(local.item.host)}
      repository={repository()}
      initThreadID={local.item.getInitialThreadId() ?? undefined}
      owner={local.item.owner}
      repo={local.item.repo}
      number={local.item.number}
      workdir={local.item.workdir}
    />
  );
}
