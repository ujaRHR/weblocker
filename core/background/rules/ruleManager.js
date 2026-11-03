import { storage } from "../../../libs/storage.js";
import { generateDomainRules } from "./domainRules.js";
import { generateKeywordRules } from "./keywordRules.js";
import { makeDomainFilter } from "../utils/filters.js";

export function updateRulesFromStorage() {
  storage.getItem("weblockerSettings", (result) => {
    const {
      enabled = true,
      redirectUrl = "https://google.com",
      redirectType = "default",
      blockedDomains = [],
      blockedKeywords = [],
      whitelistedDomains = [],
      blockMode = "smart",
    } = result || {};

    chrome.declarativeNetRequest.getDynamicRules((existingRules) => {
      const removeRuleIds = (existingRules || []).map((r) => r.id);

      if (!enabled) {
        if (removeRuleIds.length > 0) {
          chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds });
        }
        return;
      }

      const finalRedirectUrl =
        redirectType === "custom" && redirectUrl.startsWith("http")
          ? redirectUrl
          : chrome.runtime.getURL("views/focused.html");

      let redirectHost = "";
      if (finalRedirectUrl.startsWith("http")) {
        try {
          redirectHost = new URL(finalRedirectUrl).hostname;
        } catch {}
      }
      const excludedRequestDomains = redirectHost ? [redirectHost] : [];

      let id = 1;
      const rules = [];

      // Rules for whitelisted domains
      whitelistedDomains.forEach((domain) => {
        const filter = makeDomainFilter(domain);
        if (filter) {
          rules.push({
            id: id++,
            priority: 200,
            action: { type: "allow" },
            condition: { urlFilter: filter, resourceTypes: ["main_frame"] },
          });
        }
      });

      // Rules for blocked domains
      const domainRules = generateDomainRules(
        blockedDomains,
        whitelistedDomains,
        finalRedirectUrl,
        id,
        excludedRequestDomains
      );

      rules.push(...domainRules);
      id += domainRules.length;

      // Rules for blocked keywords
      if (blockMode === "smart") {
        const keywordRules = generateKeywordRules(
          blockedKeywords,
          finalRedirectUrl,
          id,
          excludedRequestDomains
        );

        rules.push(...keywordRules);
        id += keywordRules.length;
      }

      const maxRules =
        chrome.declarativeNetRequest.MAX_NUMBER_OF_DYNAMIC_RULES || 5000;

      chrome.declarativeNetRequest.updateDynamicRules(
        {
          removeRuleIds,
          addRules: rules.slice(0, maxRules),
        },
        () => {
          if (chrome.runtime.lastError) {
            console.error(
              "Rule update failed:",
              chrome.runtime.lastError.message
            );
          }
        }
      );
    });
  });
}
