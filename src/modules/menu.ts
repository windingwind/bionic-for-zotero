import { getPref, setPref } from "../utils/prefs";
import { toggleCurrentItemStatus, getCurrentItemStatus } from "../utils/status";

export { initMenus };

function setMenuItemChecked(menuElem: Element, checked: boolean): void {
  // Firefox 153+ (Zotero 11) treats XUL `checked` as a boolean attribute
  // matched on presence alone, so `checked="false"` still renders as checked.
  if (Zotero.platformMajorVersion >= 153) {
    menuElem.toggleAttribute("checked", checked);
  } else {
    menuElem.setAttribute("checked", checked ? "true" : "false");
  }
}

function initMenus(_win: _ZoteroTypes.MainWindow): void {
  Zotero.MenuManager.registerMenu({
    menuID: "bionicReaderMenu",
    pluginID: addon.data.config.addonID,
    target: "main/menubar/view",
    menus: [
      { menuType: "separator", enableForTabTypes: ["reader/pdf"] },
      {
        menuType: "menuitem",
        l10nID: `${addon.data.config.addonRef}-menu-enableBionic`,
        enableForTabTypes: ["reader/pdf"],
        onShowing: (_ev, context) => {
          context.menuElem.setAttribute("type", "checkbox");
          setMenuItemChecked(
            context.menuElem,
            Boolean(getPref("enableBionicReader")),
          );
        },
        onCommand: () => {
          setPref("enableBionicReader", !getPref("enableBionicReader"));
        },
      },
      {
        menuType: "menuitem",
        l10nID: `${addon.data.config.addonRef}-menu-enableBionicForCurrentItem`,
        enableForTabTypes: ["reader/pdf"],
        onShowing: (_ev, context) => {
          const itemID = (
            context as _ZoteroTypes.MenuManager.MenubarMenuContext
          ).items?.[0]?.id;
          if (!itemID) {
            context.setVisible(false);
            return;
          }
          context.menuElem.setAttribute("type", "checkbox");
          setMenuItemChecked(context.menuElem, getCurrentItemStatus(itemID));
        },
        onCommand: (_ev, context) => {
          const itemID = (
            context as _ZoteroTypes.MenuManager.MenubarMenuContext
          ).items?.[0]?.id;
          if (!itemID) {
            return;
          }
          toggleCurrentItemStatus(itemID);
        },
      },
      {
        menuType: "menuitem",
        l10nID: `${addon.data.config.addonRef}-menu-refreshReaders`,
        enableForTabTypes: ["reader/pdf"],
        onCommand: () => {
          addon.hooks.onRefreshReaders();
        },
      },
    ],
  });
}
