import test from "node:test";
import assert from "node:assert/strict";

import { isValidDomain } from "../libs/domainValidator.js";
import { isValidKeyword } from "../libs/keywordValidator.js";
import {
  makeDomainFilter,
  makeKeywordFilter,
} from "../core/background/utils/filters.js";
import { generateDomainRules } from "../core/background/rules/domainRules.js";
import { generateKeywordRules } from "../core/background/rules/keywordRules.js";
import { formatTime } from "../helpers/utils/time.js";

test("isValidDomain accepts hostnames and IPs, rejects junk", () => {
  assert.equal(isValidDomain("example.com"), true);
  assert.equal(isValidDomain("sub.domain.co.uk"), true);
  assert.equal(isValidDomain("192.168.1.1"), true);
  assert.equal(isValidDomain("localhost"), true);
  assert.equal(isValidDomain("EXAMPLE.COM"), true);

  assert.equal(isValidDomain("example.com/path"), false);
  assert.equal(isValidDomain("example.com?query=1"), false);
  assert.equal(isValidDomain("https://example.com"), false);
  assert.equal(isValidDomain("not a domain"), false);
  assert.equal(isValidDomain(""), false);
});

test("isValidKeyword accepts slugs, rejects spaces and empties", () => {
  assert.equal(isValidKeyword("gaming"), true);
  assert.equal(isValidKeyword("social-media"), true);
  assert.equal(isValidKeyword("stream_video"), true);

  assert.equal(isValidKeyword("has space"), false);
  assert.equal(isValidKeyword(""), false);
});

test("makeDomainFilter wraps bare domains, leaves wrapped ones alone", () => {
  assert.equal(makeDomainFilter("facebook.com"), "||facebook.com^");
  assert.equal(makeDomainFilter("||already.done^"), "||already.done^");
  assert.equal(makeDomainFilter("  twitter.com  "), "||twitter.com^");
});

test("makeKeywordFilter trims, returns null for blank", () => {
  assert.equal(makeKeywordFilter("  distraction  "), "distraction");
  assert.equal(makeKeywordFilter("   "), null);
});

test("generateDomainRules skips whitelisted domains", () => {
  const blocked = ["bad.com", "allowed.com"];
  const whitelisted = ["allowed.com"];
  const redirect = "chrome-extension://id/views/focused.html";
  const rules = generateDomainRules(blocked, whitelisted, redirect, 1, [
    "extension-id",
  ]);

  assert.equal(rules.length, 1);
  assert.equal(rules[0].id, 1);
  assert.equal(rules[0].priority, 100);
  assert.equal(rules[0].condition.urlFilter, "||bad.com^");
  assert.deepEqual(rules[0].condition.excludedRequestDomains, ["extension-id"]);
  assert.equal(rules[0].action.redirect.url, redirect);
});

test("generateKeywordRules assigns sequential ids starting from base", () => {
  const keywords = ["tiktok", "reel"];
  const redirect = "https://focus.com";
  const rules = generateKeywordRules(keywords, redirect, 10, ["focus.com"]);

  assert.equal(rules.length, 2);
  assert.equal(rules[0].id, 10);
  assert.equal(rules[0].priority, 1);
  assert.equal(rules[0].condition.urlFilter, "tiktok");
  assert.deepEqual(rules[0].condition.excludedRequestDomains, ["focus.com"]);
  assert.equal(rules[1].id, 11);
  assert.equal(rules[1].condition.urlFilter, "reel");
});

test("formatTime pads seconds to two digits", () => {
  assert.equal(formatTime(0), "0m 00s");
  assert.equal(formatTime(65), "1m 05s");
  assert.equal(formatTime(3600), "60m 00s");
});
