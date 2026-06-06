'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_atom_octicon = require('../atom/octicon.js');
var tabGroup = require('../../tab-group.js');
var lib_views_dialogView = require('./dialog-view.js');
var lib_views_directorySelect = require('./directory-select.js');
var lib_views_remoteConfigurationView = require('./remote-configuration-view.js');
var lib_views_repositoryHomeSelectionView = require('./repository-home-selection-view.js');
var lib_views_tabbable = require('./tabbable.js');
require('../../index4.js');
require('../../_commonjsHelpers.js');
require('../atom/commands.js');
require('atom');
require('../atom/panel.js');
require('../../worker-manager.js');
require('electron');
require('../../event-kit.js');
require('path');
require('querystring');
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
require('../../index2.js');
require('../models/model-observer.js');
require('../models/patch/patch-buffer.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-diff');
require('what-the-status');
require('../async-queue.js');
require('net');
require('../models/author.js');
require('../models/patch/file.js');
require('../models/branch.js');
require('../../console.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/operation-states.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../atom/button.js');
require('./file-patch-meta-view.js');
require('../atom/keystroke.js');
require('./loading-view.js');
require('../../index7.js');
require('../../index5.js');
require('../graphql/index.js');
require('../../graphql.web.js');
require('../hooks/use-github-client.js');
require('./query-error-view.js');
require('./error-view.js');
require('./github-login-view.js');
require('../shared/keytar-strategy.js');
require('../queries/keys.js');

var _tmpl$ = /*#__PURE__*/web.template(`<h1 class=github-Create-header>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div class="github-Create-repo block">`),
  _tmpl$3 = /*#__PURE__*/web.template(`<div class="github-Create-visibility block"><span class=github-Create-visibilityHeading>Visibility:</span><label class="github-Create-visibilityOption input-label">Public</label><label class="github-Create-visibilityOption input-label">Private`),
  _tmpl$4 = /*#__PURE__*/web.template(`<div class=github-Create-localPath>`);
const DIALOG_TEXT = {
  create: {
    heading: 'Create GitHub repository',
    hostPath: 'Destination path:',
    progressMessage: 'Creating repository...',
    acceptText: 'Create'
  },
  publish: {
    heading: 'Publish GitHub repository',
    hostPath: 'Local path:',
    progressMessage: 'Publishing repository...',
    acceptText: 'Publish'
  }
};
function CreateDialogView(props) {
  let text = () => DIALOG_TEXT[props.request.identifier];
  const tabGroup$1 = new tabGroup.TabGroup();
  const didChangeVisibility = event => {
    if (!event.target || !(event.target instanceof HTMLInputElement)) return;
    props.didChangeVisibility(event.target?.value ?? '');
  };
  return solid.createComponent(lib_views_dialogView, {
    get progressMessage() {
      return text().progressMessage;
    },
    get acceptEnabled() {
      return props.acceptEnabled;
    },
    get acceptText() {
      return text().acceptText;
    },
    get accept() {
      return props.accept;
    },
    get cancel() {
      return props.request.cancel;
    },
    tabGroup: tabGroup$1,
    get inProgress() {
      return props.inProgress;
    },
    get error() {
      return props.error;
    },
    get workspace() {
      return props.workspace;
    },
    get commands() {
      return props.commands;
    },
    get children() {
      return [(() => {
        var _el$ = _tmpl$();
        web.insert(_el$, solid.createComponent(lib_atom_octicon, {
          icon: "globe"
        }), null);
        web.insert(_el$, () => text().heading, null);
        return _el$;
      })(), (() => {
        var _el$2 = _tmpl$2();
        web.insert(_el$2, solid.createComponent(solid.Show, {
          get when() {
            return !!props.user;
          },
          get children() {
            return solid.createComponent(lib_views_repositoryHomeSelectionView.default, {
              tabGroup: tabGroup$1,
              get commands() {
                return props.commands;
              },
              autofocusName: true,
              get user() {
                return props.user;
              },
              get nameBuffer() {
                return props.repoName;
              },
              get selectedOwnerID() {
                return props.selectedOwnerID;
              },
              get didChangeOwnerID() {
                return props.didChangeOwnerID;
              },
              get isLoading() {
                return props.isLoading;
              }
            });
          }
        }));
        return _el$2;
      })(), (() => {
        var _el$3 = _tmpl$3(),
          _el$4 = _el$3.firstChild,
          _el$5 = _el$4.nextSibling,
          _el$6 = _el$5.firstChild,
          _el$7 = _el$5.nextSibling,
          _el$8 = _el$7.firstChild;
        web.insert(_el$5, solid.createComponent(lib_views_tabbable.TabbableInput, {
          tabGroup: tabGroup$1,
          get commands() {
            return props.commands;
          },
          "class": "input-radio",
          type: "radio",
          name: "visibility",
          value: "PUBLIC",
          get checked() {
            return props.selectedVisibility === 'PUBLIC';
          },
          onChange: didChangeVisibility
        }), _el$6);
        web.insert(_el$5, solid.createComponent(lib_atom_octicon, {
          icon: "globe"
        }), _el$6);
        web.insert(_el$7, solid.createComponent(lib_views_tabbable.TabbableInput, {
          tabGroup: tabGroup$1,
          get commands() {
            return props.commands;
          },
          "class": "input-radio",
          type: "radio",
          name: "visibility",
          value: "PRIVATE",
          get checked() {
            return props.selectedVisibility === 'PRIVATE';
          },
          onChange: didChangeVisibility
        }), _el$8);
        web.insert(_el$7, solid.createComponent(lib_atom_octicon, {
          icon: "mirror-private"
        }), _el$8);
        return _el$3;
      })(), (() => {
        var _el$9 = _tmpl$4();
        web.insert(_el$9, solid.createComponent(lib_views_directorySelect, {
          tabGroup: tabGroup$1,
          get commands() {
            return props.commands;
          },
          get currentWindow() {
            return props.currentWindow;
          },
          get buffer() {
            return props.localPath;
          },
          get disabled() {
            return props.request.identifier === 'publish';
          }
        }));
        return _el$9;
      })(), solid.createComponent(lib_views_remoteConfigurationView, {
        tabGroup: tabGroup$1,
        get commands() {
          return props.commands;
        },
        get currentProtocol() {
          return props.selectedProtocol;
        },
        get didChangeProtocol() {
          return props.didChangeProtocol;
        },
        get sourceRemoteBuffer() {
          return props.sourceRemoteName;
        }
      })];
    }
  });
}

module.exports = CreateDialogView;
