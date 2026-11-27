// repository-home-selection-view
import {
  InfiniteData,
  QueryKey,
  useInfiniteQuery
} from '@tanstack/solid-query';
import { TextBuffer } from 'atom';
import {
  createEffect,
  createMemo,
  createSignal,
  mergeProps,
  on,
  onCleanup,
  onMount,
  Show
} from 'solid-js';

import { graphql, ResultOf, VariablesOf } from '../graphql/index';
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

type QueryParams = VariablesOf<typeof QUERY>;
type QueryResult = ResultOf<typeof QUERY>;

/** A user, with the first page of their organizations. */
export type RepositoryHomeSelectionUser = ResultOf<
  typeof REPOSITORY_HOME_SELECTION_VIEW_USER
>;

// `node(id:)` can return any kind of node; only a user has organizations.
function organizationsOf(page: QueryResult) {
  let node = page.node;
  return node && 'organizations' in node ? node.organizations : null;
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
        let pageInfo = organizationsOf(lastPage)?.pageInfo;
        if (!pageInfo?.hasNextPage) {
          return undefined;
        }
        return { ...baseParams(), organizationCursor: pageInfo.endCursor };
      }
    };
  });
}

interface RepositoryHomeSelectionViewProps {
  user?: RepositoryHomeSelectionUser;

  // Model
  nameBuffer: TextBuffer;
  isLoading: boolean;
  selectedOwnerID: string;
  tabGroup: TabGroup;
  autofocusOwner?: boolean;
  autofocusName?: boolean;

  // Selection callback
  didChangeOwnerID(ownerID: string): unknown;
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

  const $query = createInfiniteHomeSelectionQuery(props.user?.id ?? '');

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

    // This view's own query re-fetches from the first page, so once it has
    // any pages, they supersede the first page that arrived with `user`.
    let pages = $query.data?.pages ?? [];
    let edges = pages.length
      ? pages.flatMap((page) => organizationsOf(page)?.edges ?? [])
      : (props.user.organizations.edges ?? []);

    for (let edge of edges) {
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

  const schedulePageLoad = () => {
    if ($query.hasNextPage && !$query.isFetchingNextPage) {
      $query.fetchNextPage();
    }
    if (!$query.hasNextPage && interval) {
      clearInterval(interval);
    }
  };

  const currentOwner = () =>
    options().find((o) => o.id === props.selectedOwnerID) ?? options()[0];

  // solid-select keeps its own value, starting from `initialValue`. Remount
  // it whenever the owner changes other than through the picker itself (e.g.,
  // once the user's data arrives), but not after a pick, so it keeps focus.
  let lastPickedID: string | undefined;
  let [pickerVersion, setPickerVersion] = createSignal(0);
  createEffect(
    on(
      () => currentOwner()?.id,
      (id) => {
        if (id !== lastPickedID) setPickerVersion((v) => v + 1);
      },
      { defer: true }
    )
  );

  const didChangeOwner = (owner: OwnerOption) => {
    lastPickedID = owner.id;
    props.didChangeOwnerID(owner.id);
  };

  // The original's `renderOwner`, used for both the options and the chosen
  // value.
  const formatOwner = (owner: OwnerOption) => (
    <>
      <div class="github-RepositoryHome-ownerOption">
        <img
          alt=""
          src={owner.avatarURL}
          class="github-RepositoryHome-ownerAvatar"
        />
        <span class="github-RepositoryHome-ownerName">{owner.login}</span>
      </div>
      <Show when={owner.disabled && !owner.placeholder}>
        <div class="github-RepositoryHome-ownerUnwritable">
          (insufficient permissions)
        </div>
      </Show>
    </>
  );

  onMount(() => schedulePageLoad());

  let interval: ReturnType<typeof setInterval> | undefined;

  // Once we successfully fetch the first page, schedule subsequent page loads
  // every half-second until we have the whole list.
  createEffect(
    on(
      () => $query.isSuccess,
      (isSuccess) => {
        if (isSuccess && !interval) {
          interval = setInterval(schedulePageLoad, PAGE_DELAY);
        }
      }
    )
  );
  onCleanup(() => clearInterval(interval));

  return (
    <div class="github-RepositoryHome">
      <Show when={pickerVersion() + 1} keyed>
        {(_version) => (
          <TabbableSelect
            tabGroup={props.tabGroup}
            autofocus={props.autofocusOwner}
            class="github-RepositoryHome-owner"
            disabled={props.isLoading}
            options={options()}
            initialValue={currentOwner()}
            format={formatOwner}
            isOptionDisabled={(option: OwnerOption) => option.disabled}
            onChange={didChangeOwner}
          />
        )}
      </Show>
      <span class="github-RepositoryHome-separator">/</span>
      <TabbableTextEditor
        tabGroup={props.tabGroup}
        autofocus={props.autofocusName}
        mini={true}
        buffer={props.nameBuffer}
      />
    </div>
  );
}
