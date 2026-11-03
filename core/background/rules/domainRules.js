import { makeDomainFilter } from "../utils/filters.js";

export function generateDomainRules(
  blockedDomains,
  whitelistedDomains,
  redirectUrl,
  startId = 1,
  excludedRequestDomains = []
) {
  const rules = [];
  const filters = blockedDomains.map(makeDomainFilter).filter(Boolean);
  const whiteFilters = whitelistedDomains.map(makeDomainFilter).filter(Boolean);

  filters.forEach((filter) => {
    if (!whiteFilters.includes(filter)) {
      const condition = { urlFilter: filter, resourceTypes: ["main_frame"] };
      if (excludedRequestDomains.length > 0) {
        condition.excludedRequestDomains = excludedRequestDomains;
      }
      rules.push({
        id: startId++,
        priority: 100,
        action: { type: "redirect", redirect: { url: redirectUrl } },
        condition,
      });
    }
  });

  return rules;
}
