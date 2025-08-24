import { Range, TextEditor, Workspace } from 'atom';
import { mergeProps } from 'solid-js';

import Decoration from '../atom/decoration';
import Marker from '../atom/marker';

import { Endpoint } from '../models/endpoint';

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

interface CommentGutterDecorationControllerProps {
  commentRow: number;
  threadId: string;
  extraClasses?: string[];

  endpoint: Endpoint;
  owner: string;
  repo: string;
  number: number;
  workdir: string;
  editor?: TextEditor;

  workspace: Workspace;
}

export default function CommentGutterDecorationController(
  rawProps: CommentGutterDecorationControllerProps
) {
  let props = mergeProps(
    {
      extraClasses: []
    },
    rawProps
  );

  let range = () =>
    Range.fromObject([
      [props.commentRow, 0],
      [props.commentRow, Infinity]
    ]);

  const openReviewThread = async (_threadId: string) => {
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
