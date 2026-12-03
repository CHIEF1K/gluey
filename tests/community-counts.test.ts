import assert from "node:assert/strict";
import test from "node:test";
import { discordCounts, publicTelegramCount } from "../src/lib/community-counts.ts";

test("Discord counts distinguish zero online from missing counts", () => {
  assert.deepEqual(discordCounts({ approximate_member_count: 1, approximate_presence_count: 0 }), { members: 1, online: 0 });
  assert.deepEqual(discordCounts({ approximate_member_count: 1 }), { members: 1, online: null });
  assert.equal(discordCounts({ approximate_member_count: "1", approximate_presence_count: -1 }), null);
});

test("Telegram reads a public subscriber count only from the channel metadata", () => {
  assert.equal(publicTelegramCount('<div class="tgme_page_extra">1 subscriber</div>'), 1);
  assert.equal(publicTelegramCount('<div class="tgme_page_extra">1&nbsp;234 subscribers</div>'), 1234);
  assert.equal(publicTelegramCount('<p>100 subscribers</p><div class="tgme_page_extra">@glueysports</div>'), null);
});
