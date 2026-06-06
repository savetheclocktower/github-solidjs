// repository-home-selection-view
import { User } from '@octokit/graphql-schema';
import {
  InfiniteData,
  QueryKey,
  useInfiniteQuery
} from '@tanstack/solid-query';
import { Option } from '@thisbeyond/solid-select';
import { CommandRegistry, TextBuffer } from 'atom';
import {
  For,
  createEffect,
  createMemo,
  mergeProps,
  on,
  onMount
} from 'solid-js';

import { graphql } from '../graphql/index';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';
import { KEYS } from '../queries/keys';
import TabGroup from '../tab-group';

import { QueryError } from './query-error-view';
import { TabbableSelect, TabbableTextEditor } from './tabbable';

const PAGE_DELAY = 500;

export const PAGE_SIZE = 50;

export const REPOSITORY_HOME_SELECTION_VIEW_USER = graphql(`
  fragment repositoryHomeSelectionView_user on User {
    id
    login
    avatarUrl(size: 24)
    organizations(first: $organizationCount, after: $organizationCursor) {
      pageInfo {
        hasNextPage
        endCursor
      }

      edges {
        cursor
        node {
          id
          login
          avatarUrl(size: 24)
          viewerCanCreateRepositories
        }
      }
    }
  }
`);

const QUERY = graphql(
  `
    query repositoryHomeSelectionViewQuery(
      $id: ID!
      $organizationCount: Int!
      $organizationCursor: String
    ) {
      node(id: $id) {
        ... on User {
          ...repositoryHomeSelectionView_user
        }
      }
    }
  `,
  [REPOSITORY_HOME_SELECTION_VIEW_USER]
);

interface QueryParams {
  id: string;
  organizationCount: number;
  organizationCursor: string | null;
  [key: string]: unknown;
}

interface QueryResult {
  user: User;
}

type OwnerOption = {
  id: string;
  login: string;
  avatarURL: string;
  disabled: boolean;
  placeholder?: boolean;
};

function createInfiniteHomeSelectionQuery(id: string) {
  const client = useGithubClient();

  const baseParams = () => ({
    id,
    organizationCount: PAGE_SIZE,
    organizationCursor: null
  });

  const enabled = () => typeof id === 'string' && id.length > 0;

  return useInfiniteQuery<
    QueryResult,
    QueryError,
    InfiniteData<QueryResult>,
    QueryKey,
    QueryParams
  >(() => {
    return {
      enabled: enabled(),
      queryKey: KEYS.homeSelection(id),
      async queryFn({ pageParam }) {
        let result = await gqlQuery<QueryResult, QueryParams>(
          client(),
          QUERY,
          pageParam
        );
        return result;
      },
      initialPageParam: baseParams(),
      getNextPageParam(lastPage) {
        let { pageInfo } = lastPage.user.organizations;
        if (!pageInfo.hasNextPage) {
          return undefined;
        }
        return { ...baseParams(), cursor: pageInfo.endCursor };
      }
    };
  });
}

interface RepositoryHomeSelectionViewProps {
  user?: User;

  // Model
  nameBuffer: TextBuffer;
  isLoading: boolean;
  selectedOwnerID: string;
  tabGroup: TabGroup;
  autofocusOwner?: boolean;
  autofocusName?: boolean;

  // Selection callback
  didChangeOwnerID(ownerID: string): unknown;

  // Atom environment
  commands: CommandRegistry;
}

export default function RepositoryHomeSelectionView(
  rawProps: RepositoryHomeSelectionViewProps
) {
  const props = mergeProps(
    {
      autofocusOwner: false,
      autofocusName: false
    },
    rawProps
  );

  const options = createMemo<OwnerOption[]>(() => {
    if (!props.user) return [];
    let result: OwnerOption[] = [
      {
        id: props.user.id,
        login: props.user.login,
        avatarURL: props.user.avatarUrl,
        disabled: false
      }
    ];

    for (let edge of props.user.organizations.edges ?? []) {
      if (!edge?.node) continue;
      let { node } = edge;
      result.push({
        id: node.id,
        login: node.login,
        avatarURL: node.avatarUrl,
        disabled: !node.viewerCanCreateRepositories
      });
    }

    if ($query.isFetchingNextPage) {
      result.push({
        id: 'loading',
        login: 'Loading…',
        avatarURL: '',
        disabled: true,
        placeholder: true
      });
    }

    return result;
  });

  const $query = createInfiniteHomeSelectionQuery(props.user?.id ?? '');

  const schedulePageLoad = () => {
    if ($query.hasNextPage && !$query.isFetchingNextPage) {
      $query.fetchNextPage();
    }
    if (!$query.hasNextPage && interval) {
      clearInterval(interval);
    }
  };

  const didChangeOwner = (owner: User) => props.didChangeOwnerID(owner.id);
  const currentOwner = () =>
    options().find((o) => o.id === props.selectedOwnerID) ?? options()[0];

  onMount(() => schedulePageLoad());

  let interval: ReturnType<typeof setInterval> | undefined;

  // Once we successfully fetch the first page, schedule subsequent page loads
  // every half-second until we have the whole list.
  createEffect(() => {
    on(
      () => $query.isSuccess,
      () => {
        interval = setInterval(schedulePageLoad, PAGE_DELAY);
      }
    );
  });

  return (
    <div class="github-RepositoryName">
      <TabbableSelect
        tabGroup={props.tabGroup}
        commands={props.commands}
        autofocus={props.autofocusOwner}
        class="github-RepositoryHome-owner"
        isOptionDisabled={(option: OwnerOption) => option.disabled}
        disabled={props.isLoading}
        optionToValue={(option: OwnerOption) => option}
        value={currentOwner}
        onChange={didChangeOwner}
      >
        <For each={options()}>
          {(owner) => (
            <Option option={owner.login}>
              <img
                alt=""
                src={owner.avatarURL}
                class="github-RepositoryHome-ownerAvatar"
              />
              {owner.login}
            </Option>
          )}
        </For>
      </TabbableSelect>
      <span class="github-RepositoryHome-separator">/</span>
      <TabbableTextEditor
        tabGroup={props.tabGroup}
        commands={props.commands}
        autofocus={props.autofocusName}
        mini={true}
        buffer={props.nameBuffer}
      />
    </div>
  );
}
