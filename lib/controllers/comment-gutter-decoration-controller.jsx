import { mergeProps } from 'solid-js';
import { Range } from 'atom';
import Decoration from '../atom/decoration';
import Marker from '../atom/marker';
// import ReviewsItem from '../items/reviews-item';


// commentRow: PropTypes.number.isRequired,
// threadId: PropTypes.string.isRequired,
// extraClasses: PropTypes.array,
//
// workspace: PropTypes.object.isRequired,
// endpoint: EndpointPropType.isRequired,
// owner: PropTypes.string.isRequired,
// repo: PropTypes.string.isRequired,
// number: PropTypes.number.isRequired,
// workdir: PropTypes.string.isRequired,
// editor: PropTypes.object,
//
// // For metric reporting
// parent: PropTypes.string.isRequired,
export default function CommentGutterDecorationController(rawProps) {
  let props = mergeProps({
    extraClasses: [],
  }, rawProps);

  let range = () => Range.fromObject([
    [props.commentRow, 0],
    [props.commentRow, Infinity]
  ]);

  const openReviewThread = async (threadId) => {
    // TODO
    // const uri = ReviewsItem.buildURI({
    //   host: props.endpoint.getHost(),
    //   owner: props.owner,
    //   repo: props.repo,
    //   number: props.number,
    //   workdir: props.workdir
    // });
    // const reviewsItem = await props.workspace.open(uri, { searchAllPanes: true });
    // reviewsItem.jumpToThread(threadId);
  };

  return (
    <Marker
      key={`github-comment-gutter-decoration-${props.threadId}`}
      editor={props.editor}
      exclusive={true}
      invalidate="surround"
      bufferRange={range()}
    >
      <Decoration
        editor={props.editor}
        type="gutter"
        gutterName="github-comment-icon"
        class={`github-editorCommentGutterIcon ${props.extraClasses.join(' ')}`}
      >
        <button
          class="icon icon-comment"
          onClick={() => openReviewThread(props.threadId)}
        />
      </Decoration>
    </Marker>
  );
}
