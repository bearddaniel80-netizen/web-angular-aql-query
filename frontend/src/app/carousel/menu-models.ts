export interface MenuModelItem {
  id: string;
  label: string;
  endpoint: string;
}

export type SubmenuItem = string | { id?: string; name: string };

export type MenuMode =
  | "default" | "github" | "html" | "markdown" | "pdf" | "cache"
  | "failfast" | "failfastquery" | "profile" | "retry";

export const SYSTEM_MENU: MenuModelItem[] = [
  { id: "system", label: "System Sources", endpoint: "/api/system/list" },
];

/** Used by the shared carousel when no menu is passed in. */
export const DEFAULT_MENU = SYSTEM_MENU;
