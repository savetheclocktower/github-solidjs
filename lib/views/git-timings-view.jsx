import { createMemo, createSignal, For, onCleanup, Show, splitProps } from 'solid-js';
import { render } from 'solid-js/web';
import { TextBuffer } from 'atom';
import { Emitter, CompositeDisposable } from 'event-kit';
// @ts-ignore
import { remote } from 'electron';
const { dialog } = remote;
import memoize from 'lodash.memoize';
import fs from 'fs-extra';

import Octicon from '../atom/octicon';
import { autobind } from '../helpers';

const genArray = memoize(function genArray(interval, count) {
  const arr = [];
  for (let i = 1; i <= count; i++) {
    arr.push(interval * i);
  }
  return arr;
}, (interval, count) => `${interval}:${count}`);

class Marker {
  static deserialize(data) {
    const marker = new Marker(data.label, () => {});
    marker.end = data.end;
    marker.markers = data.markers;
    return marker;
  }

  constructor(label, didUpdate) {
    this.label = label;
    this.didUpdate = didUpdate;
    this.end = null;
    this.markers = [];
  }

  getStart() {
    return this.markers.length ? this.markers[0].start : null;
  }

  getEnd() {
    return this.end;
  }

  mark(sectionName, start) {
    this.markers.push({
      name: sectionName,
      start: start || performance.now()
    });
  }

  finalize() {
    this.end = performance.now();
    this.didUpdate?.();
  }

  getTimings() {
    return this.markers.map((timing, idx, ary) => {
      const next = ary[idx + 1];
      const end = next ? next.start : this.getEnd();
      return { ...timing, end };
    });
  }

  serialize() {
    return {
      label: this.label,
      end: this.end,
      markers: this.markers.slice(),
    };
  }
}

// marker: PropTypes.instanceOf(Marker).isRequired,
function MarkerTooltip(props) {
  let divStyles = {
    textAlign: 'left',
    maxWidth: '300px',
    whiteSpace: 'initial'
  };
  let ulStyles = { paddingLeft: 20, marginTop: 10 };
  return (
    <div style={divStyles}>
      <strong><code>{props.marker.label}</code></strong>
      <ul style={ulStyles}>
        {props.marker.getTimings().map(({ name, start, end }) => {
          let duration = end - start;
          return (
            <li>
              {name}: {Math.floor(duration * 100 / 100)}ms
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const COLORS = {
  queued: 'red',
  prepare: 'cyan',
  nexttick: 'yellow',
  execute: 'green',
  ipc: 'pink',
};

// marker: PropTypes.instanceOf(Marker).isRequired,
function MarkerSpan(props) {
  const [_, others] = splitProps(props, ['marker']);

  let timings = () => props.marker.getTimings();
  let totalTime = () => props.marker.getEnd() - props.marker.getStart();

  let percentages = timings().map(({ name, start, end }) => {
    let duration = end - start;
    return {
      color: COLORS[name],
      percent: duration / totalTime() * 100
    };
  });

  let ref;
  let tooltipDisposable;

  let handleMouseOver = () => {
    if (!ref) return;
    let elem = document.createElement('div');
    render(
      () => <MarkerTooltip marker={props.marker} />,
      elem
    );
    tooltipDisposable?.dispose();
    tooltipDisposable = atom.tooltips.add(ref, {
      item: elem,
      placement: 'auto bottom',
      trigger: 'manual'
    });
  };

  let closeTooltip = () => {
    tooltipDisposable?.dispose();
    tooltipDisposable &&= null;
  };

  let handleMouseOut = () => closeTooltip();
  onCleanup(() => closeTooltip());


  return (
    <span
      {...others}
      ref={ref}
      onMouseOver={handleMouseOver}
      onMouseOut={handleMouseOut}
    >
      {percentages.map(({ color, percent }) => {
        let style = { width: `${percent}%`, background: color };
        return (
          <span class="waterfall-marker-section" style={style} />
        );
      })}
    </span>
  );
}

// markers: PropTypes.arrayOf(PropTypes.instanceOf(Marker)).isRequired,
// zoomFactor: PropTypes.number.isRequired,
function Waterfall(props) {

  let state = createMemo(() => {
    let firstMarker = props.markers[0];
    let lastMarker = props.markers[props.markers.length - 1];
    let startTime = firstMarker.getStart();
    let endTime = lastMarker.getEnd();
    let totalDuration = endTime - startTime;

    let timelineMarkInterval = null;
    if (props.zoomFactor <= 0.15) {
      timelineMarkInterval = 1000;
    } else if (props.zoomFactor <= 0.3) {
      timelineMarkInterval = 500;
    } else if (props.zoomFactor <= 0.6) {
      timelineMarkInterval = 250;
    } else {
      timelineMarkInterval = 100;
    }

    const timelineMarks = genArray(timelineMarkInterval, Math.ceil(totalDuration / timelineMarkInterval));

    return {
      firstMarker,
      lastMarker,
      startTime,
      endTime,
      totalDuration,
      timelineMarks
    }
  });

  return (
    <div class="waterfall-scroller">
      <div class="waterfall-container">

        <div class="waterfall-time-markers">
          <For each={state().timelineMarks}>
            {(time) => {
              const leftPos = time * props.zoomFactor;
              const style = { left: `${leftPos}px` };
              return <span class="waterfall-time-marker" style={style} data-key={`tm:${time}`} />;
            }}
          </For>
        </div>

        <div class="waterfall-timeline">
          <For each={state().timelineMarks}>
            {(time) => {
              const leftPos = time * props.zoomFactor;
              const style = { left: `${leftPos}px` };
              return <span class="waterfall-timeline-label" style={style} data-key={`tl:${time}`}>{time}ms</span>;
            }}
          </For>
        </div>

        <For each={props.markers}>
          {(marker, i) => {
            if (
              marker.getStart() === null ||
              marker.getEnd() === null
            ) {
              return <div data-key={i} />;
            }

            let startOffset = marker.getStart() - state().startTime;
            let duration = marker.getEnd() - marker.getStart();
            const markerStyle = {
              left: startOffset * props.zoomFactor,
              width: duration * props.zoomFactor
            };

            const spanStyle = {
              paddingLeft: markerStyle.left + markerStyle.width
            };

            return (
              <div class="waterfall-row">
                <span
                  class="waterfall-row-label"
                  style={spanStyle}
                >
                  {marker.label}
                </span>
                <MarkerSpan
                  class="waterfall-marker"
                  style={markerStyle}
                  marker={marker}
                />
              </div>
            )
          }}
        </For>

      </div>
    </div>
  );

}


// markers: PropTypes.arrayOf(PropTypes.instanceOf(Marker)).isRequired,
function WaterfallWidget(props) {
  let [zoomFactor, setZoomFactor] = createSignal(0.3);
  let [collapsed, setCollapsed] = createSignal(false);

  let firstMarker = () => props.markers[0];
  let lastMarker = () => props.markers[props.markers.length - 1];

  let startTime = () => firstMarker().getStart();
  let endTime = () => lastMarker().getEnd();
  let duration = () => endTime() - startTime();

  const handleZoomFactorChange = (event) => {
    setZoomFactor(parseFloat(event.target.value));
  };
  const handleCollapseClick = () => setCollapsed(!collapsed());

  const handleExportClick = async (e) => {
    e.preventDefault();
    const json = JSON.stringify(
      props.markers.map(m => m.serialize()),
      null,
      '  '
    );
    const buffer = new TextBuffer({ text: json });
    const { filePath } = await dialog.showSaveDialog({
      defaultPath: 'git-timings.json',
    });
    if (!filePath) return;
    buffer.saveAs(filePath);
    buffer.destroy();
  };

  return (
    <div class="waterfall-widget inset-panel">
      <div class="waterfall-header">
        <div class="waterfall-header-text">
          <span
            onClick={handleCollapseClick}
            class="collapse-toggle"
          >{collapsed() ? '\u25b6' : '\u25bc'}</span>
          {props.markers.length} event(s) over {Math.floor(duration())}ms
        </div>

        <div class="waterfall-header-controls">
          <button
            class="waterfall-export-button btn btn-sm"
            onClick={handleExportClick}>Export</button>
          <Octicon icon="search" />
          <input
            type="range"
            class="input-range"
            min={0.1}
            max={1}
            step={0.01}
            value={zoomFactor()}
            onChange={handleZoomFactorChange}
          />
        </div>
      </div>
      <Show when={!collapsed()}>
        <Waterfall markers={props.markers} zoomFactor={zoomFactor()} />
      </Show>
    </div>
  );
}

function GitTimingsViewComponent() {
  let [key, setKey] = createSignal(0);
  let disposable = GitTimingsView.onDidUpdate(() => setKey((prev) => ++prev));
  onCleanup(() => disposable.dispose());
  let groups = () => GitTimingsView.groups;

  const handleImportClick = async (e) => {
    e.preventDefault();
    const { filePaths } = await dialog.showOpenDialog({
      properties: ['openFile'],
    });
    if (!filePaths.length) {
      return;
    }
    const filename = filePaths[0];
    try {
      const contents = await fs.readFile(filename, { encoding: 'utf8' });
      const data = JSON.parse(contents);
      const restoredMarkers = data.map(item => Marker.deserialize(item));
      GitTimingsView.restoreGroup(restoredMarkers);
    } catch (_err) {
      atom.notifications.addError(`Could not import timings from ${filename}`);
    }
  };

  return (
    <div class="github-GitTimingsView" data-key={key()}>
      <div class="github-GitTimingsView-header">
        <button class="import-button btn" onClick={handleImportClick}>Import</button>
      </div>
      <For each={groups()}>
        {(group) => (
          <WaterfallWidget key={group.id} markers={group.markers} />
        )}
      </For>
    </div>
  )
}

const GitTimingsView = {
  markers: null,
  groups: [],
  groupId: 0,
  emitter: new Emitter(),
  lastMarkerTime: null,
  updateTimer: null,
  URI_PATTERN: 'atomx-github-solidjs://debug/timings',
  buildURI() {
    return this.URI_PATTERN;
  },

  generateMarker(label) {
    let marker = new Marker(label);
    let now = performance.now();
    if (
      !this.markers ||
      (this.lastMarkerTime && Math.abs(now - this.lastMarkerTime) >= 5000)
    ) {
      this.groupId++;
      this.markers = [];
      this.groups.unshift({ id: this.groupId, markers: this.markers });
      if (this.groups.length > 100) {
        this.groups.pop();
      }
    }
    this.lastMarkerTime = now;
    this.markers.push(marker);
    GitTimingsView.scheduleUpdate();
    return marker;
  },

  restoreGroup(group) {
    this.groupId++;
    this.groups.unshift({ id: this.groupId, markers: group });
    GitTimingsView.scheduleUpdate();

  },

  scheduleUpdate(immediate = false) {
    if (this.updateTimer) {
      clearTimeout(this.updateTimer);
    }
    this.updateTimer = setTimeout(() => {
      this.updateTimer = null;
      this.emitter.emit('did-update')
    }, immediate ? 0 : 1000);
  },

  onDidUpdate(callback) {
    return this.emitter.on('did-update', callback);
  },

  View: GitTimingsViewComponent
}

export default GitTimingsView;
