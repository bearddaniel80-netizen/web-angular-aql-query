import type { MenuMode, SubmenuItem } from "./menu-models";

const modeSegments: Record<MenuMode, string> = {
  default: "",
  github: "github/",
  html: "html/",
  markdown: "markdown/",
  pdf: "pdf/",
  cache: "cache/",
  failfast: "failfast/",
  failfastquery: "failfast/query/",
  profile: "profile/",
  retry: "retry/3/",
};

export function buildSubmenuEndpoint({
  activeMenu,
  item,
  mode = "default",
}: {
  activeMenu: string;
  item: SubmenuItem;
  mode?: MenuMode;
}): string {
  const segment = modeSegments[mode];

  if (segment === undefined) {
    throw new Error(`Unknown menu mode: ${mode}`);
  }

  const value = typeof item === "string" ? item : (item.id ?? item.name);

  return `/api/${activeMenu}/${segment}${value}`;
}
