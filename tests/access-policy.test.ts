import assert from "node:assert/strict";
import { test } from "node:test";
import { isCrawler } from "../src/lib/crawlers.ts";

test("crawler identification covers search engines, AI collectors, and scraping clients", () => {
  for (const userAgent of [
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "Mozilla/5.0 (compatible; bingbot/2.0)",
    "Mozilla/5.0 (compatible; GPTBot/1.0)",
    "meta-externalagent/1.1",
    "Yahoo! Slurp",
    "ExampleCrawler/1.0",
    "CCBot/2.0",
    "Scrapy/2.11",
    "python-requests/2.32",
    "HeadlessChrome/135.0.0.0",
    "curl/8.0",
  ]) assert.equal(isCrawler(userAgent), true, userAgent);
  assert.equal(isCrawler(null), true);
});

test("ordinary desktop and mobile browsers remain eligible", () => {
  for (const userAgent of [
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/135.0.0.0 Safari/537.36",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 Version/18.2 Mobile/15E148 Safari/604.1",
  ]) assert.equal(isCrawler(userAgent), false, userAgent);
});
