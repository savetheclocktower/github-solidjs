// Must come first, before anything renders.
import './solid-setup';

import GithubPackage from './github-package';

let pack: any;

const entry = {
  initialize() {
    pack = new GithubPackage({
      workspace: atom.workspace,
      project: atom.project,
      commands: atom.commands,
      notifications: atom.notifications,
      tooltips: atom.tooltips,
      styles: atom.styles,
      keymaps: atom.keymaps,
      grammars: atom.grammars,
      config: atom.config,
      deserializers: atom.deserializers,

      confirm: atom.confirm.bind(atom),
      getLoadSettings: atom.getLoadSettings.bind(atom),
      currentWindow: atom.getCurrentWindow(),

      configDirPath: atom.getConfigDirPath()
    });
  }
};

// Auto-bind everything on the package. (Probably not worth the trouble.)
let TARGET = new Proxy(entry, {
  get(target: any, name: string | symbol) {
    if (pack && Reflect.has(pack, name)) {
      let item = pack[name];
      if (typeof item === 'function') {
        item = item.bind(pack);
      }
      return item;
    } else {
      return target[name];
    }
  }
});

export default TARGET;
