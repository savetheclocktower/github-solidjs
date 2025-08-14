import { splitProps } from 'solid-js';

import { BasePaneItem } from '../atom/pane-item';
import GitTabContainer from '../containers/git-tab-container';

function GitTabItemView (props) {
  let [{ paneItem }, rest] = splitProps(props, ['paneItem']);
  console.log('GitTabItemView ref:', props.ref, performance.now());

  // if (paneItem) {
  //   Object.assign(paneItem, {
  //     getTitle () {
  //       return 'Git';
  //     },
  //
  //     getIconName () {
  //       return 'git-commit';
  //     },
  //
  //     getDefaultLocation () {
  //       return 'right';
  //     },
  //
  //     getPreferredWidth () {
  //       return 400;
  //     },
  //
  //     getWorkingDirectory () {
  //       return props.repository.getWorkingDirectoryPath();
  //     },
  //
  //     serialize () {
  //       return {
  //         deserializer: 'GitDockItem',
  //         uri: this.getURI()
  //       };
  //     }
  //   });
  // }
  console.log('[ref-quest] GitTabItemView ref:', props.ref);

  return (
    <GitTabContainer {...rest} />
  );
}

// const GitTabItem = {
//   URI_PATTERN: 'atomx-github-solidjs://dock-item/git',
//   buildURI () {
//     return this.URI_PATTERN;
//   },
//   View: GitTabItemView
// };

// export default GitTabItem;


export default class GitTabPaneItem extends BasePaneItem {
  static URI_PATTERN = 'atomx-github-solidjs://dock-item/git';

  static buildURI () {
    return this.URI_PATTERN;
  }

  static View = GitTabItemView;

  constructor() {
    super();
    this.element ??= document.createElement('div');
    this.element.classList.add('git-tab-item-solidjs');
  }

  /** @override */
  getTitle () {
    return 'Git';
  }

  getIconName () {
    return 'git-commit';
  }

  getDefaultLocation () {
    return 'right';
  }

  getPreferredWidth () {
    return 400;
  }

  getWorkingDirectory () {
    // TODO
    // return this.props.repository.getWorkingDirectoryPath();
  }

  /** @override */
  // serialize () {
  //   console.log('Serialize:');
  //   return {
  //     deserializer: 'GitDockItem',
  //     uri: this.getURI()
  //   };
  // }

  /** @override */
  getURI () {
    return GitTabPaneItem.URI_PATTERN;
  }
}
