'use strict';

/**
 * Whether the local HEAD tracks this pull request's head, by `pull/N/head`
 * refspec or its head repository.
 *
 * Always returns `false` when the repository no longer exists.
 */
function isCheckedOutPullRequest(branches, remotes, pullRequest) {
  const {
    headRepository,
    repository
  } = pullRequest;
  if (!headRepository) return false;
  const headPush = branches.getHeadBranch().getPush();
  const headRemote = remotes.withName(headPush.getRemoteName());
  const pushedRef = headPush.getShortRemoteRef();
  const fromPullRefspec = headRemote.getOwner() === repository.owner.login && headRemote.getRepo() === repository.name && pushedRef === `pull/${pullRequest.number}/head`;
  const fromHeadRepo = headRemote.getOwner() === headRepository.owner.login && headRemote.getRepo() === headRepository.name && pushedRef === pullRequest.headRefName;
  return fromPullRefspec || fromHeadRepo;
}

exports.isCheckedOutPullRequest = isCheckedOutPullRequest;
