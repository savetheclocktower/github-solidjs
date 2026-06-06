import { initGraphQLTada } from 'gql.tada';
import type { introspection } from '../types/graphql-env.d.ts';
export declare const graphql: initGraphQLTada<{
    introspection: introspection;
    scalars: {
        DateTime: string;
        GitObjectID: string;
        HTML: string;
        URI: string;
    };
}>;
export type { FragmentOf, ResultOf, VariablesOf } from 'gql.tada';
export { readFragment } from 'gql.tada';
