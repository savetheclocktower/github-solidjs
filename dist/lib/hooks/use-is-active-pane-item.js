'use strict';

var solid = require('../../solid-z-Hc6QoT.js');
var lib_atom_uriPattern = require('../atom/uri-pattern.js');
require('url');

// const previewWatcher = watchWorkspaceItem(
//   props.workspace,
//   CommitPreviewItem.buildURI(props.repository.getWorkingDirectoryPath()),
//
//   'commitPreviewActive'
// );
function useIsActivePaneItem(workspace, pattern) {
  const uriPattern = () => {
    return pattern instanceof lib_atom_uriPattern.default ? pattern : new lib_atom_uriPattern.default(pattern);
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
  const itemMatches = item => {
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
  const [isActivePaneItem, setIsActivePaneItem] = solid.createSignal(isActiveItem());
  const updateActiveState = () => {
    setIsActivePaneItem(isActiveItem());
  };
  let sub = workspace.getCenter().onDidChangeActivePaneItem(updateActiveState);
  solid.onCleanup(() => sub?.dispose());
  return isActivePaneItem;
}

module.exports = useIsActivePaneItem;
