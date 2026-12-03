export interface BannerUnit {
  scriptUrl: string;
  key: string;
  width: number;
  height: number;
}

export interface PlayerBanners {
  mobile: BannerUnit | null;
  desktop: BannerUnit | null;
}

export function readBannerUnit(script: string | undefined, key: string | undefined, width: number, height: number): BannerUnit | null {
  if (!script || !key || !/^[a-z0-9_-]+$/i.test(key)) return null;
  try {
    const url = new URL(script.trim());
    if (url.protocol !== "https:" || url.username || url.password || url.hash) return null;
    return { scriptUrl: url.href, key, width, height };
  } catch {
    return null;
  }
}

export function selectBanner(banners: PlayerBanners, width: number) {
  if (banners.desktop && width >= banners.desktop.width) return banners.desktop;
  return banners.mobile && width >= banners.mobile.width ? banners.mobile : null;
}

export function bannerDocument(unit: BannerUnit) {
  const options = JSON.stringify({ key: unit.key, format: "iframe", width: unit.width, height: unit.height, params: {} })
    .replaceAll("<", "\\u003c");
  const source = unit.scriptUrl.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>Advertisement</title><style>body{margin:0}</style><script>var atOptions = ${options};</script><script data-cfasync="false" src="${source}"></script></html>`;
}
