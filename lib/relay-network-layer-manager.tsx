// import moment from 'moment';
// import { Environment, Network, RecordSource, Store } from 'relay-runtime';
// import * as util from 'util';
//
// import { Endpoint } from './models/endpoint';
// import { Token } from './models/github-login-model';
//
// const LODASH_ISEQUAL = 'lodash.isequal';
// let isEqual = null;
//
// const RELAY_ENVIRONMENT_PER_URL = new Map();
// const TOKEN_PER_URL = new Map();
// const FETCH_PER_URL = new Map();
//
// const RESPONSES_BY_QUERY = new Map();
//
// function logRatelimitApi(headers: Headers) {
//   const remaining = headers.get('x-ratelimit-remaining');
//   const total = headers.get('x-ratelimit-limit');
//   const resets = headers.get('x-ratelimit-reset');
//   // @ts-ignore
//   const resetsIn = moment.unix(parseInt(resets, 10)).from();
//
//   // eslint-disable-next-line no-console
//   console.debug(
//     `GitHub API Rate Limiting Info: ${remaining}/${total} requests left — resets ${resetsIn}`
//   );
// }
//
// type OperationPattern = {
//   name: string;
//   text?: string;
//   variables: Record<string, unknown>;
//   trace?: unknown;
// };
//
// type QueryResponse = unknown;
//
// type ResponseBundle = {
//   promise: Promise<void>;
//   handler: (op: OperationPattern) => { data: QueryResponse };
//   variables: Record<string, unknown>;
//   trace?: unknown;
// };
//
// export function expectRelayQuery(
//   operationPattern: OperationPattern,
//   response: QueryResponse
// ) {
//   let resolve, reject;
//   const handler =
//     typeof response === 'function' ? response : () => ({ data: response });
//
//   const promise = new Promise((res, rej) => {
//     resolve = res;
//     reject = rej;
//   });
//
//   const existing = RESPONSES_BY_QUERY.get(operationPattern.name) || [];
//   existing.push({
//     promise,
//     handler,
//     variables: operationPattern.variables || {},
//     trace: operationPattern.trace
//   });
//   RESPONSES_BY_QUERY.set(operationPattern.name, existing);
//
//   const disable = () => RESPONSES_BY_QUERY.delete(operationPattern.name);
//
//   return { promise, resolve: resolve!, reject, disable };
// }
//
// export function clearRelayExpectations() {
//   RESPONSES_BY_QUERY.clear();
//   RELAY_ENVIRONMENT_PER_URL.clear();
//   TOKEN_PER_URL.clear();
//   FETCH_PER_URL.clear();
//   RESPONSES_BY_QUERY.clear();
// }
//
// class GraphQLError extends Error {
//   name = 'GraphQLError';
//
//   response?: Response;
//   responseText?: string;
//   rawStack?: Error['stack'];
//   errors?: string[];
//
//   constructor(
//     message: string,
//     {
//       response,
//       responseText,
//       errors
//     }: {
//       response?: Response;
//       responseText?: string;
//       errors?: string[];
//     } = {}
//   ) {
//     super(message);
//     this.message = message;
//     this.response = response;
//     this.responseText = responseText;
//     this.rawStack = this.stack;
//     this.errors = errors;
//   }
// }
//
// function createFetchQuery(url: string) {
//   if (atom.inSpecMode()) {
//     return function specFetchQuery(
//       operation: OperationPattern,
//       variables: Record<string, unknown>,
//       _cacheConfig: unknown,
//       _uploadables: unknown
//     ) {
//       const expectations: ResponseBundle[] =
//         RESPONSES_BY_QUERY.get(operation.name) || [];
//       const match = expectations.find((expectation) => {
//         // Lazily require `lodash.isequal` so we can keep it as a dev
//         // dependency. Require indirectly to trick electron-link into not
//         // following this.
//         isEqual ??= require(LODASH_ISEQUAL);
//         return isEqual(expectation.variables, variables);
//       });
//
//       if (!match) {
//         // eslint-disable-next-line no-console
//         console.log(
//           `GraphQL query ${operation.name} was:\n  ${(
//             operation.text ?? ''
//           ).replace(/\n/g, '\n  ')}\n` + util.inspect(variables)
//         );
//
//         const e = new GraphQLError(
//           `Unexpected GraphQL query: ${operation.name}`
//         );
//         e.rawStack = e.stack;
//         throw e;
//       }
//
//       const responsePromise = match.promise.then(() => {
//         return match.handler(operation);
//       });
//
//       if (match.trace) {
//         // eslint-disable-next-line no-console
//         console.log(`[Relay] query "${operation.name}":\n${operation.text}`);
//         responsePromise.then(
//           (result) => {
//             // eslint-disable-next-line no-console
//             console.log(`[Relay] response "${operation.name}":`, result);
//           },
//           (err) => {
//             // eslint-disable-next-line no-console
//             console.error(
//               `[Relay] error "${operation.name}":\n${err.stack || err}`
//             );
//             throw err;
//           }
//         );
//       }
//
//       return responsePromise;
//     };
//   }
//
//   return async function fetchQuery(
//     operation: OperationPattern,
//     variables: Record<string, unknown>,
//     _cacheConfig: unknown,
//     _uploadables: unknown
//   ) {
//     const currentToken = TOKEN_PER_URL.get(url);
//
//     let response;
//     try {
//       response = await fetch(url, {
//         method: 'POST',
//         headers: {
//           'content-type': 'application/json',
//           Authorization: `bearer ${currentToken}`,
//           Accept: 'application/vnd.github.antiope-preview+json'
//         },
//         body: JSON.stringify({
//           query: operation.text,
//           variables
//         })
//       });
//     } catch (e: any) {
//       // A network error was encountered. Mark it so that `QueryErrorView` and
//       // `ErrorView` can distinguish these, because the errors from `fetch` are
//       // TypeErrors without much information.
//       e.network = true;
//       e.rawStack = e.stack;
//       throw e;
//     }
//
//     try {
//       if (atom && atom.inDevMode()) logRatelimitApi(response.headers);
//     } catch (_e) {
//       /* do nothing */
//     }
//
//     if (response.status !== 200) {
//       const e = new GraphQLError(
//         `GraphQL API endpoint at ${url} returned ${response.status}`
//       );
//       e.response = response;
//       e.responseText = await response.text();
//       e.rawStack = e.stack;
//       throw e;
//     }
//
//     const payload = await response.json();
//
//     if (payload && payload.errors && payload.errors.length > 0) {
//       const e = new GraphQLError(
//         `GraphQL API endpoint at ${url} returned an error for query ${operation.name}.`
//       );
//       e.response = response;
//       e.errors = payload.errors;
//       throw e;
//     }
//
//     return payload;
//   };
// }
//
// export default class RelayNetworkLayerManager {
//   static getEnvironmentForHost(endpoint: Endpoint, token: Token) {
//     const url = endpoint.getGraphQLRoot();
//     let { environment, network } = RELAY_ENVIRONMENT_PER_URL.get(url) || {};
//     TOKEN_PER_URL.set(url, token);
//
//     if (!environment) {
//       if (!token) {
//         throw new Error(
//           `You must authenticate to ${endpoint.getHost()} first.`
//         );
//       }
//
//       const source = new RecordSource();
//       const store = new Store(source);
//       network = Network.create(this.getFetchQuery(endpoint, token));
//       environment = new Environment({ network, store });
//
//       RELAY_ENVIRONMENT_PER_URL.set(url, { environment, network });
//     }
//     return environment;
//   }
//
//   static getFetchQuery(endpoint: Endpoint, token: Token) {
//     const url = endpoint.getGraphQLRoot();
//     TOKEN_PER_URL.set(url, token);
//     let fetch = FETCH_PER_URL.get(url);
//     if (!fetch) {
//       fetch = createFetchQuery(url);
//       FETCH_PER_URL.set(fetch, undefined);
//     }
//     return fetch;
//   }
// }
