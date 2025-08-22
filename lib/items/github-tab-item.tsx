import GithubTabContainer from '../containers/github-tab-container';

function GithubTabItemView (props) {
  console.log('in GithubTabItemView!');
  return (
    <GithubTabContainer {...props} />
  );
}
//
// class GithubTabItem extends BaseTabItem {
//   static URI_PATTERN = 'atomx-github-solidjs://dock-item/github';
//   static buildURI () {
//     return this.URI_PATTERN;
//   }
//
//   render () {
//     return (
//       <GithubTabItemView
//
//       />
//     )
//   }
// }

const GithubTabItem = {
  URI_PATTERN: 'atomx-github-solidjs://dock-item/github',
  buildURI () {
    return this.URI_PATTERN;
  },
  View: GithubTabItemView
};

export default GithubTabItem;
