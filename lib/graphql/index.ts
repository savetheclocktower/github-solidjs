import { initGraphQLTada } from 'gql.tada';

import type { introspection } from '../types/graphql-env.d.ts';

export const graphql = initGraphQLTada<{
  // A fragment's fields merge into the type of any document that spreads it,
  // so a parent can pass its data straight to a child that declared the
  // fragment. Components type their props as `ResultOf<typeof THE_FRAGMENT>`,
  // and `readFragment` is unnecessary (though harmless).
  disableMasking: true;
  introspection: introspection;
  // GitHub's custom scalars all arrive as JSON strings (even `BigInt`).
  scalars: {
    Base64String: string;
    BigInt: string;
    Date: string;
    DateTime: string;
    GitObjectID: string;
    GitRefname: string;
    GitSSHRemote: string;
    GitTimestamp: string;
    HTML: string;
    PreciseDateTime: string;
    URI: string;
    X509Certificate: string;
  };
}>();

export type { FragmentOf, ResultOf, VariablesOf } from 'gql.tada';
export { readFragment } from 'gql.tada';
