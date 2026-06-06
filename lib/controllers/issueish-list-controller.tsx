import { Menu, MenuItem, shell } from '@electron/remote';
import { Issue, PullRequest, SearchResultItem } from '@octokit/graphql-schema';
import { JSX, createEffect, createSignal, mergeProps, on } from 'solid-js';

import { Endpoint } from '../models/endpoint';
import Issueish, { GithubCommitList } from '../models/issueish';

import { GithubRepository } from '../containers/remote-container';

import { CHECK_SUITES_ACCUMULATOR_COMMIT } from '../accumulators/check-suites-accumulator';
import { FragmentOf, graphql, readFragment } from '../graphql/index';
import Console from '../utils/console';
import IssueishListView from '../views/issueish-list-view';
import { QueryError } from '../views/query-error-view';

const DEBUG = true;
const CONSOLE = new Console('[IssueishListController]', { enabled: DEBUG });

// type SearchResult = {
//   number: number;
//   title: string;
//   url: string;
//   author: { login: string; avatarUrl: string };
//   createdAt: string;
//   headRefName: string;
//   repository: GithubRepository;
//   commits: GithubCommitList;
// };

export const ISSUEISH_LIST_CONTROLLER_RESULTS = graphql(
  `
    fragment issueishListController_results on PullRequest {
      number
      title
      url
      author {
        login
        avatarUrl
      }
      createdAt
      headRefName

      repository {
        id
        name
        owner {
          login
        }
      }

      commits(last: 1) {
        nodes {
          commit {
            status {
              contexts {
                id
                state
              }
            }

            ...checkSuitesAccumulator_commit
          }
        }
      }
    }
  `,
  [CHECK_SUITES_ACCUMULATOR_COMMIT]
);

export interface IssueishListControllerProps {
  results?: FragmentOf<typeof ISSUEISH_LIST_CONTROLLER_RESULTS>[];
  total?: number;
  isLoading: boolean;
  title: string;
  error?: QueryError;

  resultFilter?(issueish: Issueish): boolean;
  onOpenIssueish(issueish: Issueish): Promise<object>;
  onOpenReviews(issueish: Issueish): Promise<object>;
  onOpenMore?(): unknown;

  emptyComponent?(issueish: Issueish): JSX.Element;
  endpoint?: Endpoint;
  needReviewsButton?: boolean;
}

export default function IssueishListController(
  rawProps: IssueishListControllerProps
) {
  const props = mergeProps(
    {
      results: [] as IssueishListControllerProps['results'],
      total: 0,
      resultFilter: () => true
    },
    rawProps
  );
  CONSOLE.log('Props:', { ...props });

  const [issueishes, setIssueishes] = createSignal<Issueish[]>([]);

  createEffect(
    on(
      () => props.results,
      (results) => {
        let newIssueishes = (results ?? [])
          .map((node) => {
            let unmaskedNode = readFragment(
              ISSUEISH_LIST_CONTROLLER_RESULTS,
              node
            );
            return new Issueish(unmaskedNode);
          })
          .filter(props.resultFilter);

        CONSOLE.log('Setting issueishes to', newIssueishes);

        setIssueishes(newIssueishes);
      }
    )
  );

  const openOnGitHub = async (url: string) => await shell.openExternal(url);

  const showActionsMenu = (issueish: Issueish) => {
    const menu = new Menu();
    menu.append(
      new MenuItem({
        label: 'See reviews',
        click: () => props.onOpenReviews(issueish)
      })
    );
    menu.append(
      new MenuItem({
        label: 'Open on GitHub',
        click: () => openOnGitHub(issueish.getGitHubURL())
      })
    );
  };

  return (
    <IssueishListView
      title={props.title}
      isLoading={props.isLoading}
      total={props.total}
      issueishes={issueishes()}
      error={props.error}
      needReviewsButton={props.needReviewsButton}
      onIssueishClick={props.onOpenIssueish}
      onMoreClick={props.onOpenMore}
      openReviews={props.onOpenReviews}
      openOnGitHub={openOnGitHub}
      showActionsMenu={showActionsMenu}
      emptyComponent={props.emptyComponent}
    />
  );
}
