import MultiFilePatchController from './multi-file-patch-controller';

export default function CommitPreviewController (props) {
  return (
    <MultiFilePatchController
      surface={props.surficeToCommitPreviewButton}
      {...props}
    />
  )
}
