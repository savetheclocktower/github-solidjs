import { AbstractPaneItem, Workspace } from 'atom';
import { createSignal, onCleanup } from 'solid-js';

import URIPattern from '../atom/uri-pattern';

// const previewWatcher = watchWorkspaceItem(
//   props.workspace,
//   CommitPreviewItem.buildURI(props.repository.getWorkingDirectoryPath()),
//
//   'commitPreviewActive'
// );

export default function useIsActivePaneItem(
  workspace: Workspace,
  pattern: URIPattern | string
) {
  const uriPattern = () => {
    return pattern instanceof URIPattern ? pattern : new URIPattern(pattern);
  };

  // const findItem = () => {
  //   for (let pane of workspace.getPanes()) {
  //     for (let item of pane.getItems()) {
  //       if (item.element?.contains(viewRef)) {
  //         return item;
  //       }
  //     }
  //   }
  //   return null;
  // };

  const itemMatches = (item: AbstractPaneItem | HTMLElement) => {
    if (item instanceof HTMLElement) return false;
    let uri = item?.getURI?.();
    if (!uri) return false;
    return uriPattern().matches(uri).ok();
  };

  const isActiveItem = () => {
    for (let pane of workspace.getPanes()) {
      if (itemMatches(pane.getActiveItem())) {
        return true;
      }
    }
    return false;
  };

  const [isActivePaneItem, setIsActivePaneItem] = createSignal<boolean>(
    isActiveItem()
  );

  const updateActiveState = () => {
    setIsActivePaneItem(isActiveItem());
  };

  let sub = workspace.getCenter().onDidChangeActivePaneItem(updateActiveState);

  onCleanup(() => sub?.dispose());

  return isActivePaneItem;
}
