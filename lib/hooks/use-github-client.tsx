// import { graphql } from '@octokit/graphql';
import { GraphQlResponse, RequestParameters } from '@octokit/graphql/types';
import {
  AnyVariables,
  type Client,
  DocumentInput,
  createClient,
  fetchExchange
} from '@urql/core';

import {
  Accessor,
  JSX,
  Resource,
  createContext,
  createEffect,
  createMemo,
  createSignal,
  useContext
} from 'solid-js';

import { Token } from '../models/github-login-model';

import Console from '../utils/console';
import { QueryError, UnknownQueryError } from '../views/query-error-view';

// 

// // Use DocumentNodes directly
// const query = gql`...`;
// const result = await client.query(query, variables).toPromise();

const DEBUG = true;
const CONSOLE = new Console('[useGithubClient]', { enabled: DEBUG });

// type GraphQLClient = ReturnType<typeof graphql.defaults>;
type GraphQLClient = Client;
type GraphQLDocumentNode = ReturnType<typeof gql>;

type GithubClientContextValue = {
  client: Accessor<GraphQLClient>;
  token: Accessor<string | null>;
};

export const GithubClientContext = createContext<GithubClientContextValue>({
  client: () => makeClientWithToken(null),
  token: () => null
});

// function makeRequestWithClient<ResponseData>(
//   client: GraphQLClient,
//   query: string | GraphQLDocumentNode,
//   parameters?: RequestParameters
// ): GraphQlResponse<ResponseData> {
//   let gqlString = typeof query === 'string' ? query : query.toString();
//   if (gqlString === '[object Object]') {
//     console.error('WHOOPS! Bad conversion of item:', query, gqlString);
//     throw new Error('Bad GQL!');
//   }
//   return client.query<ResponseData>(gqlString, parameters);
// }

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
  CONSOLE.warn('Returning TOKENFUL client:', token, performance.now());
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
  //
  // // let defaults = token
  // //   ? {
  // //       headers: {
  // //         authorization: `token ${token}`
  // //       }
  // //     }
  // //   : {};
  // // let client = graphql.defaults(defaults);
  // return <ResponseData,>(
  //   query: string | GraphQLDocumentNode,
  //   parameters?: RequestParameters
  // ) => {
  //   return makeRequestWithClient<ResponseData>(client, query, parameters);
  // };
}

interface GithubClientProviderProps {
  token: string;
  children: JSX.Element;
}

export async function gqlQuery<QR, QP extends AnyVariables = AnyVariables>(
  client: Client,
  query: DocumentInput<QR, QP>,
  variables?: QP
) {
  let result = await client.query<QR, QP>(query, variables ?? ({} as QP));
  if (result.error) {
    let error = new QueryError(result.error.message);
    if (result.error.graphQLErrors) {
      error.addErrors(...result.error.graphQLErrors);
    }
    throw error;
  }
  if (!result.data) {
    throw new UnknownQueryError(new Error('No response'));
  }
  return result.data;
}

// interface SimpleGraphQLClient {
//   <ResponseData>(
//     query: string | GraphQLDocumentNode,
//     parameters?: RequestParameters
//   ): GraphQlResponse<ResponseData>;
// }

export function GithubClientProvider(props: GithubClientProviderProps) {
  const [client, setClient] = createSignal<Client>(makeClientWithToken(null));
  const [token, setToken] = createSignal<string | null>(null);

  createEffect(() => {
    CONSOLE.log(
      'Token changed to',
      props.token,
      'hence making new client',
      performance.now()
    );
    let newClient = makeClientWithToken(props.token);
    setClient(() => newClient);
    setToken(() => props.token);
  });

  return (
    <GithubClientContext.Provider value={{ client, token }}>
      {props.children}
    </GithubClientContext.Provider>
  );
}

export function useGithubClientWithToken(
  token: Accessor<Token> | Resource<Token>
) {
  let client = createMemo(() => {
    let _token = token();
    return makeClientWithToken(typeof _token === 'string' ? _token : null);
  });
  return client;
}

export function useGithubClientToken() {
  const { token } = useContext(GithubClientContext);
  return token;
}

export function useGithubClient() {
  const { client } = useContext(GithubClientContext);
  return client;
}
