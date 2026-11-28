'use strict';

var remote = require('@electron/remote');
var solid = require('../../solid.js');

// @ts-ignore
const {
  Menu,
  MenuItem
} = remote;
/**
 * Where views get their context menus: Electron's, unless something above
 * provides another (specs do, to see and use the menu).
 */
const MenuContext = solid.createContext({
  createMenu: () => new Menu(),
  createMenuItem: options => new MenuItem(options)
});
const useMenuFactory = () => solid.useContext(MenuContext);

exports.MenuContext = MenuContext;
exports.useMenuFactory = useMenuFactory;
