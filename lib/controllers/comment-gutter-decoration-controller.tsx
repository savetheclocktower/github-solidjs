import { Range, TextEditor } from 'atom';
import cx from 'classnames';
import { mergeProps } from 'solid-js';

import Decoration from '../atom/decoration';
import Marker from '../atom/marker';
import { useAtom } from '../atom-environment';

import { Endpoint } from '../models/endpoint';

import ReviewsItem from '../items/reviews-item';
import { COMMENT_ICON_GUTTER } from '../package-config';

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
}

export default function CommentGutterDecorationController(
  rawProps: CommentGutterDecorationControllerProps
) {
  let props = mergeProps({ extraClasses: [] }, rawProps);
  const { workspace } = useAtom();

  let range = () =>
    Range.fromObject([
      [props.commentRow, 0],
      [props.commentRow, Infinity]
    ]);

  const openReviewThread = async (threadId: string) => {
    const uri = ReviewsItem.buildURI({
      host: props.endpoint.getHost(),
      owner: props.owner,
      repo: props.repo,
      number: String(props.number),
      workdir: props.workdir
    });
    const item = await workspace.open(uri, { searchAllPanes: true });
    if (item instanceof ReviewsItem) item.jumpToThread(threadId);
  };

  const decorationClasses = () =>
    cx('github-editorCommentGutterIcon', props.extraClasses);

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
        gutterName={COMMENT_ICON_GUTTER}
        class={decorationClasses()}
      >
        <button
          class="icon icon-comment"
          onClick={() => openReviewThread(props.threadId)}
        />
      </Decoration>
    </Marker>
  );
}
