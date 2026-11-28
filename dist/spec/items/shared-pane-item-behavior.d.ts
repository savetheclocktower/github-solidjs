import BasePaneItem from '../../lib/atom/base-pane-item';
/**
 * Cases every diff pane item shares, since the behavior lives in
 * `BasePaneItem`. (The original package repeated them in each item's spec.)
 *
 * The original reported the embedded editor through a `RefHolder` that the
 * container filled in; here the view calls `item.didEmbedTextEditor`, so the
 * specs call it directly.
 */
export declare function itBehavesLikeABasePaneItem(buildItem: () => BasePaneItem): void;
