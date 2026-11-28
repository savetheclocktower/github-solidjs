// @ts-ignore
import remote from '@electron/remote';
import { createContext, useContext } from 'solid-js';

const { Menu, MenuItem } = remote;

/** Makes native context menus. */
export interface MenuFactory {
  createMenu(): Electron.Menu;
  createMenuItem(
    options: Electron.MenuItemConstructorOptions
  ): Electron.MenuItem;
}

/**
 * Where views get their context menus: Electron's, unless something above
 * provides another (specs do, to see and use the menu).
 */
export const MenuContext = createContext<MenuFactory>({
  createMenu: () => new Menu(),
  createMenuItem: (options) => new MenuItem(options)
});

export const useMenuFactory = () => useContext(MenuContext);
