import {
  AnyVariables,
  type Client,
  createClient,
  DocumentInput,
  fetchExchange,
  OperationResult
} from '@urql/core';
import {
  Accessor,
  createContext,
  createMemo,
  JSX,
  Resource,
  useContext
} from 'solid-js';

import { Token } from '../models/github-login-model';

import Console from '../utils/console';
import { QueryError, UnknownQueryError } from '../views/query-error-view';

const DEBUG = false;
const CONSOLE = new Console('[useGithubClient]', { enabled: DEBUG });

type GraphQLClient = Client;

type GithubClientContextValue = {
  client: Accessor<GraphQLClient>;
  token: Accessor<string | null>;
};

export const GithubClientContext = createContext<GithubClientContextValue>({
  client: () => makeClientWithToken(null),
  token: () => null
});

function makeClientWithToken(token: string | null) {
  if (token === null) {
    CONSOLE.warn('Returning TOKENLESS client', performance.now());
    return createClient({
      url: 'https://api.github.com/graphql',
      fetchOptions: {
        headers: {
          'Content-Type': 'application/json'
        }
      },
      preferGetMethod: false,
      exchanges: [fetchExchange]
    });
  }
  CONSOLE.warn('Returning TOKENFUL client', performance.now());
  const client = createClient({
    url: 'https://api.github.com/graphql',
    fetchOptions: {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    },
    preferGetMethod: false,
    exchanges: [fetchExchange]
  });
  return client;
}

/**
 * Makes a client for the github.com API that authenticates with `token`. For
 * code outside a component (e.g., a dialog's accept handler); components use
 * the client from `GithubClientContext`.
 */
export function createGithubClient(token: string) {
  return makeClientWithToken(token);
}

interface GithubClientProviderProps {
  /** Null while there's no usable token; queries that need one stay disabled. */
  token: string | null;
  children: JSX.Element;
}

function unwrapResult<QR, QP extends AnyVariables>(
  result: OperationResult<QR, QP>
) {
  if (result.error) throw QueryError.fromCombinedError(result.error);
  if (!result.data) throw new UnknownQueryError('No data in response');
  return result.data;
}

/**
 * Makes a GraphQL request.
 */
export async function gqlQuery<QR, QP extends AnyVariables = AnyVariables>(
  client: Client,
  query: DocumentInput<QR, QP>,
  variables?: QP
) {
  let result = await client.query<QR, QP>(query, variables ?? ({} as QP));
  return unwrapResult(result);
}

/**
 * Executes a GraphQL mutation.
 */
export async function gqlMutation<QR, QP extends AnyVariables = AnyVariables>(
  client: Client,
  mutation: DocumentInput<QR, QP>,
  variables?: QP
) {
  let result = await client.mutation<QR, QP>(mutation, variables ?? ({} as QP));
  return unwrapResult(result);
}

export function GithubClientProvider(props: GithubClientProviderProps) {
  // Derived synchronously, so that children's first queries already use the
  // token. (An effect would swap it in only after they had started.)
  const client = createMemo(() => makeClientWithToken(props.token));
  const token = () => props.token;

  return (
    <GithubClientContext.Provider value={{ client, token }}>
      {props.children}
    </GithubClientContext.Provider>
  );
}

/**
 * Returns a new instance of {@link Client} ready to query the GitHub API.
 */
export function useGithubClientWithToken(
  token: Accessor<Token> | Resource<Token>
) {
  let client = createMemo(() => {
    let _token = token();
    return makeClientWithToken(typeof _token === 'string' ? _token : null);
  });
  return client;
}

/**
 * Returns the contextual token for querying the GitHub API.
 */
export function useGithubClientToken() {
  const { token } = useContext(GithubClientContext);
  return token;
}

/**
 * Returns a contextual instance of {@link Client} for querying the GitHub API.
 */
export function useGithubClient() {
  const { client } = useContext(GithubClientContext);
  return client;
}
