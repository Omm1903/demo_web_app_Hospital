export type ColorMode = "light" | "dark";

export const colorModeStorageKey = "enclecta-color-mode-v1";

export function readColorMode(storage: Pick<Storage, "getItem">): ColorMode {
  try { return storage.getItem(colorModeStorageKey) === "dark" ? "dark" : "light"; }
  catch { return "light"; }
}

export function saveColorMode(storage: Pick<Storage, "setItem">, mode: ColorMode) {
  storage.setItem(colorModeStorageKey, mode);
}
