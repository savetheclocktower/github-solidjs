import { Issue, PullRequest } from '@octokit/graphql-schema';
import { useQuery } from '@tanstack/solid-query';
import { AnyVariables } from '@urql/core';

import { Match, Switch, render } from 'solid-js/web';

import IssueishTooltipContainer from '../containers/issueish-tooltip-container';

import { ResultOf, VariablesOf, graphql } from '../graphql/index';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';
import { KEYS } from '../queries/keys';

interface IssueishTooltipItemViewProps {
  issueishUrl: string;
}

// export interface QueryResult {
//   resource: {
//     state?: Issue['state'];
//     prState
//     number: Issue['number'] | PullRequest['number'];
//     title: Issue['title'] | PullRequest['title'];
//     repository: Issue['repository'] | PullRequest['repository'];
//     author: Issue['author'] | PullRequest['author'];
//     __typename: Issue['__typename'] | PullRequest['__typename'];
//   };
// }

type QueryParams = VariablesOf<typeof QUERY>;
export type QueryResult = ResultOf<typeof QUERY>;

const ISSUEISH_TOOLTIP_CONTAINER_RESOURCE = graphql(`
  fragment issueishTooltipContainer_resource on UniformResourceLocatable {
    __typename

    ... on Issue {
      issueState: state
      number
      title
      repository {
        name
        owner {
          login
        }
      }
      author {
        login
        avatarUrl
      }
    }
    ... on PullRequest {
      prState: state
      number
      title
      repository {
        name
        owner {
          login
        }
      }
      author {
        login
        avatarUrl
      }
    }
  }
`);

const QUERY = graphql(
  `
    query issueishTooltipItemQuery($issueishUrl: URI!) {
      resource(url: $issueishUrl) {
        ...issueishTooltipContainer_resource
      }
    }
  `,
  [ISSUEISH_TOOLTIP_CONTAINER_RESOURCE]
);

function createIssueishTooltipItemQuery(issueishUrl: string) {
  const client = useGithubClient();
  const queryKey = KEYS.issueishTooltipItem(issueishUrl);
  return useQuery<QueryResult>(() => ({
    queryKey,
    async queryFn() {
      let result = await gqlQuery<QueryResult, QueryParams>(client(), QUERY, {
        issueishUrl
      });
      return result;
    }
  }));
}

function IssueishTooltipItemView(props: IssueishTooltipItemViewProps) {
  let $query = createIssueishTooltipItemQuery(props.issueishUrl);

  return (
    <Switch>
      <Match when={$query.isError}>
        <div>Could not load information</div>
      </Match>
      <Match when={!!$query.data}>
        <IssueishTooltipContainer {...$query.data!} />
      </Match>
      <Match when={true}>
        <div class="github-Loader">
          <span class="github-Spinner" />
        </div>
      </Match>
    </Switch>
  );
}

export default class IssueishTooltipItem {
  issueishUrl: string;
  _element: HTMLDivElement | null = null;

  constructor(issueishUrl: string) {
    this.issueishUrl = issueishUrl;
  }

  getElement() {
    return this.element;
  }

  get element(): HTMLDivElement {
    if (this._element) return this.element;

    this._element = document.createElement('div');
    render(
      () => <IssueishTooltipItemView issueishUrl={this.issueishUrl} />,
      this._element
    );
    return this._element;
  }

  destroy() {
    this.element.remove();
  }
}
