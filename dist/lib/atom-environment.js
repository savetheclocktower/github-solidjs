'use strict';

var solid = require('../solid.js');

const AtomServicesContext = solid.createContext();
function atomServices(env) {
  return {
    workspace: env.workspace,
    commands: env.commands,
    config: env.config,
    tooltips: env.tooltips,
    notifications: env.notifications,
    project: env.project,
    keymaps: env.keymaps,
    grammars: env.grammars,
    styles: env.styles,
    deserializers: env.deserializers,
    clipboard: env.clipboard,
    beep: env.beep.bind(env),
    confirm: env.confirm.bind(env),
    // @types/atom types this as a stub interface; it's Electron's window.
    getCurrentWindow: env.getCurrentWindow.bind(env),
    getLoadSettings: env.getLoadSettings.bind(env)
  };
}
function AtomServicesProvider(props) {
  const atomEnv = solid.untrack(() => props.environment);
  return solid.createComponent(AtomServicesContext.Provider, {
    get value() {
      return atomServices(atomEnv);
    },
    get children() {
      return props.children;
    }
  });
}
function useAtom() {
  const services = solid.useContext(AtomServicesContext);
  if (!services) throw new Error('useAtom() called outside <AtomServicesProvider>');
  return services;
}

exports.AtomServicesProvider = AtomServicesProvider;
exports.useAtom = useAtom;
