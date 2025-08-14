import { createEffect, createResource, createSignal, Match, Switch } from 'solid-js';
import yubikiri from 'yubikiri';
import { CompositeDisposable, Emitter } from 'event-kit';

// import ObserveModel from '../views/observe-model';
import LoadingView from '../views/loading-view';
import CommitPreviewController from '../controllers/commit-preview-controller';
import PatchBuffer from '../models/patch/patch-buffer';

// repository: PropTypes.object.isRequired,
// largeDiffThreshold: PropTypes.number,
export default function CommitPreviewContainer (props) {
  let [renderStatusOverrides, setRenderStatusOverrides] = createSignal({});

  let patchBuffer = new PatchBuffer();
  const emitter = new Emitter();

  const onWillUpdatePatch = (cb) => {
    return emitter.on('will-update-patch', cb);
  };

  const onDidUpdatePatch = (cb) => {
    return emitter.on('did-update-patch', cb);
  };

  let [fetchEnabled, setFetchEnabled] = createSignal(false);

  props.repository.onDidChangeState(() => {
    if (!props.repository.isLoading()) {
      setFetchEnabled(true);
    }
  });

  let fetchData = () => {
    let repo = props.repository;
    let builderOpts = {
      renderStatusOverrides: renderStatusOverrides()
    };

    if (props.largeDiffThreshold !== undefined) {
      builderOpts.largeDiffThreshold = props.largeDiffThreshold;
    }

    const before = () => this.emitter.emit('will-update-patch');
    const after = patch => this.emitter.emit('did-update-patch', patch);

    return yubikiri({
      multiFilePatch: repo.getStagedChangesPatch({
        patchBuffer,
        builder: builderOpts,
        before,
        after
      })
    });
  };

  let [data, { refetch: refetchData }] = createResource(fetchEnabled, fetchData)

  let currentMultiFilePatch = () => data()?.multiFilePatch;

  let sub = new CompositeDisposable();

  createEffect((prevMultiFilePatch) => {
    if (currentMultiFilePatch() !== prevMultiFilePatch) {
      sub.dispose();
      if (currentMultiFilePatch()) {
        let disposables = currentMultiFilePatch().getFilePatches().map(fp => {
          fp.onDidChangeRenderStatus(() => {
            setRenderStatusOverrides(prevRenderStatusOverrides => {
              return {
                ...prevRenderStatusOverrides,
                [fp.getPath()]: fp.getRenderStatus()
              }
            });
          });
        });
        sub = new CompositeDisposable(disposables);
      }
      return currentMultiFilePatch();
    }
    return null;
  }, currentMultiFilePatch());

  return (
    <Switch fallback={<LoadingView />}>
      <Match when={!!data()}>
        <CommitPreviewController
          stagingStatus="staged"
          onWillUpdatePatch={onWillUpdatePatch}
          onDidUpdatePatch={onDidUpdatePatch}
          {...props}
          {...data()}
        />
      </Match>
    </Switch>
  );
}
