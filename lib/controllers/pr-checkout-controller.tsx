import { PullRequest } from '@octokit/graphql-schema';

import { JSX, createSignal } from 'solid-js';

import BranchSet from '../models/branch-set';
import EnableableOperation from '../models/enableable-operation';
import RemoteSet from '../models/remote-set';
import Repository from '../models/repository';

import type { QueryResult as IssueishDetailContainerQueryResult } from '../containers/issueish-detail-container';

import { GitError } from '../git-shell-out-strategy';
import { FragmentOf, graphql, readFragment } from '../graphql/index';

export const PR_CHECKOUT_CONTROLLER_REPOSITORY = graphql(`
  fragment prCheckoutController_repository on Repository {
    name
    owner {
      login
    }
  }
`);

export const PR_CHECKOUT_CONTROLLER_PULL_REQUEST = graphql(`
  fragment prCheckoutController_pullRequest on PullRequest {
    number
    headRefName
    headRepository {
      name
      url
      sshUrl
      owner {
        login
      }
    }
  }
`);

type CheckoutStateName = 'hidden' | 'disabled' | 'busy' | 'current';
type CheckoutStateCases<T> =
  | // Either some of the states along with a fallback `default` case…
  (Partial<Record<CheckoutStateName, T>> & { default: T })
  // …or all of the states with or without a fallback `default` case.
  | (Record<CheckoutStateName, T> & { default?: T });

class CheckoutState {
  name: CheckoutStateName;

  constructor(name: CheckoutStateName) {
    this.name = name;
  }

  when<T = unknown>(cases: CheckoutStateCases<T>) {
    return cases[this.name] || cases.default;
  }
}

export const CHECKOUT_STATES: Record<
  Uppercase<CheckoutStateName>,
  CheckoutState
> = {
  HIDDEN: new CheckoutState('hidden'),
  DISABLED: new CheckoutState('disabled'),
  BUSY: new CheckoutState('busy'),
  CURRENT: new CheckoutState('current')
};

interface PullRequestCheckoutControllerProps {
  repository: FragmentOf<typeof PR_CHECKOUT_CONTROLLER_REPOSITORY>;
  // repository: {
  //   name: string;
  //   owner: { login: string };
  // };
  pullRequest: FragmentOf<typeof PR_CHECKOUT_CONTROLLER_PULL_REQUEST>;
  // pullRequest: IssueishDetailContainerQueryResult['repository']['issueish'];
  // {
  //   number: number;
  //   headRefName: string;
  //   headRepository: {
  //     name: string;
  //     url: string;
  //     sshUrl: string;
  //     owner: { login: string };
  //   };
  // };

  // Repository model and attributes
  localRepository: Repository;
  isAbsent: boolean;
  isLoading: boolean;
  isPresent: boolean;
  isMerging: boolean;
  isRebasing: boolean;

  branches: BranchSet;
  remotes: RemoteSet;

  children: (op: EnableableOperation) => JSX.Element;
}

export default function PullRequestCheckoutController(
  props: PullRequestCheckoutControllerProps
) {
  const repo = () =>
    readFragment(PR_CHECKOUT_CONTROLLER_REPOSITORY, props.repository);
  const pullRequest = () =>
    readFragment(PR_CHECKOUT_CONTROLLER_PULL_REQUEST, props.pullRequest);
  const [checkoutInProgress, setCheckoutInProgress] =
    createSignal<boolean>(false);

  let checkoutOp = new EnableableOperation(() => {
    return checkout().catch((e) => {
      if (!GitError.is(e)) throw e;
    });
  });

  checkoutOp.toggleState(setCheckoutInProgress);

  const nextCheckoutOp = () => {
    if (props.isAbsent) {
      return checkoutOp.disable(CHECKOUT_STATES.HIDDEN, 'No repository found');
    }
    if (props.isLoading) {
      return checkoutOp.disable(CHECKOUT_STATES.DISABLED, 'Loading');
    }
    if (props.isPresent) {
      return checkoutOp.disable(
        CHECKOUT_STATES.DISABLED,
        'No repository found'
      );
    }
    if (props.isMerging) {
      return checkoutOp.disable(CHECKOUT_STATES.DISABLED, 'Merge in progress');
    }
    if (props.isRebasing) {
      return checkoutOp.disable(CHECKOUT_STATES.DISABLED, 'Rebase in progress');
    }
    if (checkoutInProgress()) {
      return checkoutOp.disable(CHECKOUT_STATES.DISABLED, 'Checking out…');
    }

    // Determine if `pullRequest.headRepository` is null; this can happen if a
    // repository has been deleted.
    if (!pullRequest().headRepository) {
      return checkoutOp.disable(
        CHECKOUT_STATES.DISABLED,
        'Pull request head repository does not exist'
      );
    }

    // Determine if we already have this PR checked out.
    const headPush = props.branches.getHeadBranch().getPush();
    const headRemote = props.remotes.withName(headPush.getRemoteName());

    // (detect checkout from pull/### refspec)
    const fromPullRefspec =
      headRemote.getOwner() === repo()?.owner.login &&
      headRemote.getRepo() === repo()?.name &&
      headPush.getShortRemoteRef() === `pull/${pullRequest().number}/head`;

    // (detect checkout from head repository)
    const fromHeadRepo =
      headRemote.getOwner() === pullRequest()!.headRepository!.owner.login &&
      headRemote.getRepo() === pullRequest()!.headRepository!.name &&
      headPush.getShortRemoteRef() === pullRequest().headRefName;

    if (fromPullRefspec || fromHeadRepo) {
      return checkoutOp.disable(CHECKOUT_STATES.CURRENT, 'Current');
    }

    return checkoutOp.enable();
  };

  const checkout = async () => {
    const headRepository = pullRequest().headRepository;
    if (!headRepository) return;
    const fullHeadRef = `refs/heads/${pullRequest().headRefName}`;
    let sourceRemoteName, localRefName;

    // Discover or create a remote pointing to the repo containing the pull
    // request's head ref. If the local repository already has the head
    // repository specified as a remote, that remote will be used, so that any
    // related configuration is picked up for the fetch. Otherwise, the head
    // repository fetch URL is used directly.
    const headRemotes = props.remotes.matchingGitHubRepository(
      headRepository.owner.login,
      headRepository.name
    );
    if (headRemotes.length > 0) {
      sourceRemoteName = headRemotes[0].getName();
    } else {
      const urls: Record<'https' | 'ssh', string> = {
        https: headRepository.url + '.git',
        ssh: headRepository.sshUrl as string
      };

      let url = urls[props.remotes.mostUsedProtocol(['https', 'ssh'])];

      // This will throw if a remote with this name already exists (and points
      // somewhere else, or we would have found it above). ¯\_(ツ)_/¯
      const remote = await props.localRepository.addRemote(
        headRepository.owner.login,
        url ?? ''
      );
      sourceRemoteName = remote.getName();
    }

    // Identify an existing local ref that already corresponds to the pull
    // request, if one exists. Otherwise, generate a new local ref name.
    const pullTargets = props.branches.getPullTargets(
      sourceRemoteName,
      fullHeadRef
    );
    if (pullTargets.length > 0) {
      localRefName = pullTargets[0].getName();

      // Check out the existing local ref.
      await props.localRepository.checkout(localRefName);
      await props.localRepository.pull(fullHeadRef, {
        remoteName: sourceRemoteName,
        ffOnly: true
      });

      return;
    }

    await props.localRepository.fetch(fullHeadRef, {
      remoteName: sourceRemoteName
    });

    // Check out the local ref and set it up to track the head ref.
    await props.localRepository.checkout(
      `pr-${pullRequest().number}/${headRepository.owner.login}/${
        pullRequest().headRefName
      }`,
      {
        createNew: true,
        track: true,
        startPoint: `refs/remotes/${sourceRemoteName}/${
          pullRequest().headRefName
        }`
      }
    );
  };

  return <>{props.children(nextCheckoutOp())}</>;
}
