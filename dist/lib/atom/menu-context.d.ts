/** Makes native context menus. */
export interface MenuFactory {
    createMenu(): Electron.Menu;
    createMenuItem(options: Electron.MenuItemConstructorOptions): Electron.MenuItem;
}
/**
 * Where views get their context menus: Electron's, unless something above
 * provides another (specs do, to see and use the menu).
 */
export declare const MenuContext: import("solid-js").Context<MenuFactory>;
export declare const useMenuFactory: () => MenuFactory;
