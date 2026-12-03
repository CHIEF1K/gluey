import assert from "node:assert/strict";
import test from "node:test";
import { bannerDocument, readBannerUnit, selectBanner } from "../src/lib/player-banner.ts";

test("the ad slot selects one banner that fits and leaves narrow players unobstructed", () => {
  const mobile = readBannerUnit("https://ads.example/mobile.js", "mobile_key", 320, 50);
  const desktop = readBannerUnit("https://ads.example/desktop.js", "desktop_key", 728, 90);
  const banners = { mobile, desktop };
  assert.equal(selectBanner(banners, 319), null);
  assert.equal(selectBanner(banners, 320), mobile);
  assert.equal(selectBanner(banners, 727), mobile);
  assert.equal(selectBanner(banners, 728), desktop);
});

test("the banner tag accepts HTTPS and encodes markup in configured values", () => {
  assert.equal(readBannerUnit("javascript:alert(1)", "key", 320, 50), null);
  assert.equal(readBannerUnit("https://ads.example/slot.js", "</script>", 320, 50), null);
  const unit = readBannerUnit("https://ads.example/slot.js?a=1&b=2", "abc_321", 320, 50);
  assert.ok(unit);
  assert.match(bannerDocument(unit), /var atOptions = \{"key":"abc_321","format":"iframe","width":320,"height":50,"params":\{\}\}/);
  assert.match(bannerDocument(unit), /src="https:\/\/ads\.example\/slot\.js\?a=1&amp;b=2"/);
});
