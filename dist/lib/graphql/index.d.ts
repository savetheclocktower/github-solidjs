import { initGraphQLTada } from 'gql.tada';
import type { introspection } from '../types/graphql-env.d.ts';
export declare const graphql: initGraphQLTada<{
    disableMasking: true;
    introspection: introspection;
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
}>;
export type { FragmentOf, ResultOf, VariablesOf } from 'gql.tada';
export { readFragment } from 'gql.tada';
