import { makeKeywordFilter } from "../utils/filters.js";

export function generateKeywordRules(
  blockedKeywords,
  redirectUrl,
  startId = 1,
  excludedRequestDomains = []
) {
  const rules = [];
  const filters = blockedKeywords.map(makeKeywordFilter).filter(Boolean);

  filters.forEach((filter) => {
    const condition = { urlFilter: filter, resourceTypes: ["main_frame"] };
    if (excludedRequestDomains.length > 0) {
      condition.excludedRequestDomains = excludedRequestDomains;
    }
    rules.push({
      id: startId++,
      priority: 1,
      action: { type: "redirect", redirect: { url: redirectUrl } },
      condition,
    });
  });

  return rules;
}
