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
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../atom/commands.js');
require('../atom/panel.js');
require('atom');
require('../../helpers.js');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('../../index6.js');
require('../atom/atom-text-editor.js');
require('@electron/remote');
require('../../index3.js');
require('../graphql/index.js');
require('../../graphql.web.js');
require('../hooks/use-github-client.js');
require('../../console.js');
require('./query-error-view.js');
require('../atom-environment.js');
require('./error-view.js');
require('./github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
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
