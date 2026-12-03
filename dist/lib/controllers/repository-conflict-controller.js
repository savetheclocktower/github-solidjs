'use strict';

var web = require('../../web.js');
var eventKit = require('../../event-kit.js');
var index = require('../../index4.js');
var path = require('path');
var solid = require('../../solid.js');
var lib_atomEnvironment = require('../atom-environment.js');
var lib_models_conflicts_resolutionProgress = require('../models/conflicts/resolution-progress.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useModelValue = require('../hooks/use-model-value.js');
var lib_packageConfig = require('../package-config.js');
var lib_controllers_editorConflictController = require('./editor-conflict-controller.js');
require('atom');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../package-json.js');
require('../models/author.js');
require('../../compare-sets.js');
require('../atom/commands.js');
require('../models/conflicts/conflict.js');
require('../models/conflicts/banner.js');
require('../models/conflicts/marker-tools.js');
require('../models/conflicts/parser/index.js');
require('../models/conflicts/position.js');
require('../models/conflicts/parser/noop-visitor.js');
require('../models/conflicts/parser/adapter.js');
require('../models/conflicts/separator.js');
require('../models/conflicts/side.js');
require('../models/conflicts/source.js');
require('./conflict-controller.js');
require('@electron/remote');
require('../atom/decoration.js');
require('../../index2.js');
require('../atom/atom-text-editor.js');
require('../../marker.js');
require('../atom/menu-context.js');
require('../atom/octicon.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div>`);
const DEFAULT_REPO_DATA = {
  workingDirectoryPath: undefined,
  mergeConflictPaths: [],
  isRebasing: false
};
function RepositoryConflictController(rawProps) {
  const {
    config,
    workspace
  } = lib_atomEnvironment.useAtom();
  let props = solid.mergeProps({
    refreshResolutionProgress: lib_helpers.EMPTY_FUNCTION,
    resolutionProgress: new lib_models_conflicts_resolutionProgress()
  }, rawProps);
  const [enabled, setEnabled] = solid.createSignal(false);
  const [openEditors, setOpenEditors] = solid.createSignal(workspace.getTextEditors());
  let subs = new eventKit.eventKitExports.CompositeDisposable();
  const fetchData = async repo => {
    return await index.pProps({
      workingDirectoryPath: repo.getWorkingDirectoryPath() ?? undefined,
      mergeConflictPaths: repo.getMergeConflicts().then(conflicts => {
        return conflicts.map(conflict => conflict.filePath);
      }),
      isRebasing: repo.isRebasing()
    });
  };
  // Refetched whenever the repository updates (e.g. a merge starts).
  let [data] = lib_hooks_useModelValue.useModelResource(() => props.repository, fetchData);
  solid.onMount(() => {
    let updateState = () => setOpenEditors(workspace.getTextEditors());
    subs.add(workspace.observeTextEditors(updateState), workspace.onDidDestroyPaneItem(updateState), config.observe(lib_packageConfig.configKey('graphicalConflictResolution'), value => setEnabled(!!value)));
  });
  solid.onCleanup(() => subs.dispose());
  const getConflictingEditors = repoData => {
    if (repoData.mergeConflictPaths.length === 0 || openEditors().length === 0 || !enabled()) {
      return [];
    }
    // Use the working directory fetched along with the conflict paths, not
    // the current repository's. When the repository changes, `data()` keeps
    // the previous repository's data until the new fetch finishes, and the
    // new repository may have no working directory at all (e.g., an absent
    // repository). (pulsar-edit/github#42)
    const commonBasePath = repoData.workingDirectoryPath;
    if (!commonBasePath) return [];
    const fullMergeConflictPaths = new Set(repoData.mergeConflictPaths.map(relativePath => path.join(commonBasePath, relativePath)));
    return openEditors().filter(editor => {
      let editorPath = editor.getPath();
      return editorPath && fullMergeConflictPaths.has(editorPath);
    });
  };
  const repoData = () => data() ?? DEFAULT_REPO_DATA;
  const conflictingEditors = () => repoData() ? getConflictingEditors(repoData()) : [];
  return (() => {
    var _el$ = _tmpl$();
    web.insert(_el$, solid.createComponent(solid.Switch, {
      fallback: null,
      get children() {
        return solid.createComponent(solid.Match, {
          get when() {
            return !!repoData();
          },
          get children() {
            return solid.createComponent(solid.For, {
              get each() {
                return conflictingEditors();
              },
              children: editor => solid.createComponent(lib_controllers_editorConflictController, {
                get resolutionProgress() {
                  return props.resolutionProgress;
                },
                editor: editor,
                get isRebase() {
                  return repoData().isRebasing;
                },
                get refreshResolutionProgress() {
                  return props.refreshResolutionProgress;
                }
              })
            });
          }
        });
      }
    }));
    return _el$;
  })();
}

module.exports = RepositoryConflictController;
