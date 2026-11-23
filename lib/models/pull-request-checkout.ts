import BranchSet from './branch-set';
import RemoteSet from './remote-set';

/** The parts of a pull request we need to recognize its local checkout. */
interface PullRequestRefs {
  number: number;
  headRefName: string;
  /** Will be `null` if the repository has been deleted. */
  headRepository: { name: string; owner: { login: string } } | null;
  /** The base repository — the one against which the PR was opened. */
  repository: { name: string; owner: { login: string } };
}

/**
 * Whether the local HEAD tracks this pull request's head, by `pull/N/head`
 * refspec or its head repository.
 *
 * Always returns `false` when the repository no longer exists.
 */
export function isCheckedOutPullRequest(
  branches: BranchSet,
  remotes: RemoteSet,
  pullRequest: PullRequestRefs
): boolean {
  const { headRepository, repository } = pullRequest;
  if (!headRepository) return false;

  const headPush = branches.getHeadBranch().getPush();
  const headRemote = remotes.withName(headPush.getRemoteName());
  const pushedRef = headPush.getShortRemoteRef();

  const fromPullRefspec =
    headRemote.getOwner() === repository.owner.login &&
    headRemote.getRepo() === repository.name &&
    pushedRef === `pull/${pullRequest.number}/head`;

  const fromHeadRepo =
    headRemote.getOwner() === headRepository.owner.login &&
    headRemote.getRepo() === headRepository.name &&
    pushedRef === pullRequest.headRefName;

  return fromPullRefspec || fromHeadRepo;
}
