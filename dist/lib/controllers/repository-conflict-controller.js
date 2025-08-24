'use strict';

var web = require('../../web.js');
var eventKit = require('../../event-kit.js');
var index = require('../../index2.js');
var path = require('path');
var solid = require('../../solid.js');
var lib_models_conflicts_resolutionProgress = require('../models/conflicts/resolution-progress.js');
var lib_gitPromptServer = require('../../worker-manager.js');
var lib_controllers_editorConflictController = require('./editor-conflict-controller.js');
require('atom');
require('electron');
require('querystring');
require('../../_commonjsHelpers.js');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../atom/pane-item.js');
require('../items/stub-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../views/loading-view.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-status');
require('../async-queue.js');
require('net');
require('../models/author.js');
require('../models/patch/file.js');
require('../models/branch.js');
require('../utils/console.js');
require('../../tslib.es6.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/patch/patch-buffer.js');
require('../models/operation-states.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../views/git-timings-view.js');
require('../atom/octicon.js');
require('../../index4.js');
require('../atom/commands.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../models/model-observer.js');
require('../../compare-sets.js');
require('../models/conflicts/conflict.js');
require('../models/conflicts/banner.js');
require('../models/conflicts/marker-tools.js');
require('../models/conflicts/parser/index.js');
require('../models/conflicts/parser/noop-visitor.js');
require('../models/conflicts/position.js');
require('../models/conflicts/parser/adapter.js');
require('../models/conflicts/separator.js');
require('../models/conflicts/side.js');
require('../models/conflicts/source.js');
require('./conflict-controller.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div>`);
const DEFAULT_REPO_DATA = {
  workingDirectoryPath: undefined,
  mergeConflictPaths: [],
  isRebasing: false
};
function RepositoryConflictController(rawProps) {
  let props = solid.mergeProps({
    refreshResolutionProgress: lib_gitPromptServer.EMPTY_FUNCTION,
    resolutionProgress: new lib_models_conflicts_resolutionProgress()
  }, rawProps);
  const [key, setKey] = solid.createSignal(0);
  const [openEditors, setOpenEditors] = solid.createSignal(props.workspace.getTextEditors());
  let subs = new eventKit.eventKitExports.CompositeDisposable();
  const forceUpdate = () => setKey(prev => prev + 1);
  const fetchData = async () => {
    let repo = props.repository;
    return await index.pProps({
      workingDirectoryPath: repo.getWorkingDirectoryPath() ?? undefined,
      mergeConflictPaths: repo.getMergeConflicts().then(conflicts => {
        return conflicts.map(conflict => conflict.filePath);
      }),
      isRebasing: repo.isRebasing()
    });
  };
  let [data] = solid.createResource(fetchData);
  solid.onMount(() => {
    let updateState = () => setOpenEditors(props.workspace.getTextEditors());
    subs.add(props.workspace.observeTextEditors(updateState), props.workspace.onDidDestroyPaneItem(updateState), props.config.observe('github.graphicalConflictResolution', () => forceUpdate()));
  });
  solid.onCleanup(() => subs.dispose());
  const getConflictingEditors = repoData => {
    if (repoData.mergeConflictPaths.length === 0 || openEditors().length === 0 || !props.config.get('github.graphicalConflictResolution')) {
      return [];
    }
    const commonBasePath = props.repository.getWorkingDirectoryPath();
    if (!commonBasePath) throw new Error('No workdir');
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
                get commands() {
                  return props.commands;
                },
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
    solid.createRenderEffect(() => web.setAttribute(_el$, "data-key", key()));
    return _el$;
  })();
}

module.exports = RepositoryConflictController;
