import { graphql } from '@octokit/graphql';

import { Token } from '../models/github-login-model';

// Setup authenticated GraphQL client

function createGraphQLClient(token: Token) {
  if (typeof token !== 'string') {
    throw new Error('Invalid token; expected string');
  }
  let result = graphql.defaults({
    headers: {
      authorization: `token ${token}`
    }
  });
  return result;
}

let currentClient: ReturnType<typeof createGraphQLClient>;
function refreshGraphQLClient(token: Token) {
  if (typeof token !== 'string') {
    throw new Error('Invalid token; expected string');
  }
  currentClient = createGraphQLClient(token);
  return currentClient;
}

let currentToken: Token | null = null;

// type WithStrippedNullValues<T extends Record<string, string | null>> = {
//   [K in keyof T]: T[K] extends null ? never : T[K];
// };

// Option 1: More precise type mapping that handles the filtering correctly
type WithStrippedNullValues<T> = {
  [K in keyof T as T[K] extends null ? never : K]: T[K] extends null
    ? never
    : T[K];
};

function isNonNull<T>(value: T | null): value is T {
  return value !== null;
}

type WithNonNullValuesCoercedToStrings<T> = {
  [K in keyof T]: T[K] extends null ? T[K] : string;
};

function coerceNonNullValuesToStrings<T>(
  record: T
): WithNonNullValuesCoercedToStrings<T> {
  if (typeof record !== 'object' || record == null) {
    throw new Error('Must be an object');
  }
  let entries = Object.entries(record);
  let mappedEntries = entries.map((entry) => {
    let [key, value] = entry;
    if (value === null || typeof value === 'string') return entry;
    return [key, String(value)];
  });
  return Object.fromEntries(
    mappedEntries
  ) as WithNonNullValuesCoercedToStrings<T>;
}

function stripNonStringValues<T>(record: T): WithStrippedNullValues<T> {
  if (typeof record !== 'object' || record == null) {
    throw new Error('Must be an object');
  }
  const entries = Object.entries(record);
  const filteredEntries = entries.filter((entry): entry is [string, string] =>
    isNonNull(entry[1])
  );
  return Object.fromEntries(filteredEntries) as WithStrippedNullValues<T>;
}

export function asQueryParameters<T>(record: T) {
  let withStringValues = coerceNonNullValuesToStrings(record);
  let withoutNullValues = stripNonStringValues(withStringValues);
  return withoutNullValues;
}

// function stripNonStringValues<T extends Record<string, string | null>>(
//   record: T
// ): WithStrippedNullValues<T> {
//   return Object.entries(record).reduce((acc, [key, value]) => {
//     if (value !== null) {
//       acc[key] = value;
//     }
//     return acc;
//   }, {} as any) as WithStrippedNullValues<T>;
// }

export function getGraphQLClient(newToken: Token | null = currentToken) {
  if (newToken === null) {
    newToken = currentToken;
  }
  if (typeof newToken !== 'string') {
    throw new Error('Invalid token');
  }
  if (typeof newToken !== 'string' && typeof currentToken === 'string') {
    throw new Error('Attempted to replace string token with non-string token');
  }
  let graphqlWithAuth = currentClient;
  if (currentToken !== newToken) {
    graphqlWithAuth = refreshGraphQLClient(newToken);
  }
  currentToken = newToken;
  return graphqlWithAuth;
}

export type QueryParameterizable<T> = {
  [K in keyof T]: null extends T[K]
    ? string | undefined
    : undefined extends T[K]
    ? string | undefined
    : string;
};

// Main utility function
export function stringifyAndStrip<T extends Record<string, any>>(
  obj: T
): QueryParameterizable<T> {
  const result: Record<string, any> = {};

  for (const [key, value] of Object.entries(obj)) {
    if (value != null) {
      if (
        typeof value === 'string' ||
        typeof value === 'number' ||
        typeof value === 'boolean' ||
        typeof value === 'bigint' ||
        typeof value === 'symbol'
      ) {
        result[key] = String(value);
      } else {
        result[key] = value;
      }
    }
  }

  return result as QueryParameterizable<T>;
}
