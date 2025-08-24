'use strict';

var web = require('../../web-A_fTijwr.js');
var eventKit = require('../../event-kit-C8-2dERA.js');
var index = require('../../index-Cpnpdtc7.js');
var path = require('path');
var solid = require('../../solid-z-Hc6QoT.js');
var lib_models_conflicts_resolutionProgress = require('../models/conflicts/resolution-progress.js');
var lib_atom_atomTextEditor = require('../../helpers-DimZuspN.js');
var lib_controllers_editorConflictController = require('./editor-conflict-controller.js');
require('atom');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('../../index-Bd1Ept0Z.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../atom/pane-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/stub-item.js');
require('../views/loading-view.js');
require('../models/author.js');
require('../../index-Br9Te2i6.js');
require('../atom/commands.js');
require('../atom/octicon.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../items/commit-detail-item.js');
require('../containers/commit-detail-container.js');
require('../views/observe-model.js');
require('../models/model-observer.js');
require('./commit-detail-controller.js');
require('../views/commit-detail-view.js');
require('../../index-CtnYcQC_.js');
require('../../moment-CqgAsJ81.js');
require('../items/issueish-detail-item.js');
require('../models/patch/file.js');
require('../models/patch/patch-buffer.js');
require('../../compare-sets-DSk7FK18.js');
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
require('../../index-CIp3_uWr.js');
require('electron');

var _tmpl$ = /*#__PURE__*/web.template(`<div>`);
const DEFAULT_REPO_DATA = {
  workingDirectoryPath: undefined,
  mergeConflictPaths: [],
  isRebasing: false
};
function RepositoryConflictController(rawProps) {
  let props = solid.mergeProps({
    refreshResolutionProgress: lib_atom_atomTextEditor.EMPTY_FUNCTION,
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
