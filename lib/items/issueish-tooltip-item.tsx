import { useQuery } from '@tanstack/solid-query';
import { Match, Switch } from 'solid-js';
import { createRoot, Owner } from 'solid-js';
import { insert } from 'solid-js/web';

import IssueishTooltipContainer from '../containers/issueish-tooltip-container';

import { graphql, ResultOf, VariablesOf } from '../graphql/index';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';
import { KEYS } from '../queries/keys';

interface IssueishTooltipItemViewProps {
  issueishUrl: string;
}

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
  private owner: Owner | null;
  private _element: HTMLDivElement | null = null;
  private disposeView: (() => void) | null = null;

  /**
   * @param owner The reactive owner of the component that shows this tooltip
   *   (`getOwner()` there). The tooltip renders in its own root, outside that
   *   component's tree, so it needs the owner to see its contexts (query
   *   client, GitHub client, Atom services).
   */
  constructor(issueishUrl: string, owner: Owner | null) {
    this.issueishUrl = issueishUrl;
    this.owner = owner;
  }

  getElement() {
    return this.element;
  }

  get element(): HTMLDivElement {
    if (this._element) return this._element;

    const element = document.createElement('div');
    this._element = element;
    this.disposeView = createRoot((dispose) => {
      insert(element, () => (
        <IssueishTooltipItemView issueishUrl={this.issueishUrl} />
      ));
      return dispose;
    }, this.owner ?? undefined);
    return element;
  }

  destroy() {
    this.disposeView?.();
    this.disposeView = null;
    this._element?.remove();
    this._element = null;
  }
}
