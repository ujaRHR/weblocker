/* Date: June 04, 2025
 * Author: Reajul Hasan Raju
 * Helper: To save inserted whitelisted domains into chrome extension's local storage
 * Source: https://github.com/ujaRHR/weblocker
 */

import { isValidDomain } from "../../libs/domainValidator.js";
import { saveSettings } from "../configs/saveSettings.js";

export function saveWhitelists(settings) {
  const value = document.getElementById("whitelistedDomains").value || "";
  const lines = value.split("\n").map((d) => d.trim()).filter(Boolean);
  const validDomains = [];
  const invalidDomains = [];

  lines.forEach((line) => {
    let cleaned = line.toLowerCase().replace(/^(?:https?|ftp):\/\//, "");
    cleaned = cleaned.split(/[/?#:]/)[0].trim();
    if (cleaned && isValidDomain(cleaned)) {
      validDomains.push(cleaned);
    } else {
      invalidDomains.push(line);
    }
  });

  settings.whitelistedDomains = [...new Set(validDomains)];
  saveSettings(settings);

  const whitelistWarning = document.getElementById("whitelistWarning");
  if (invalidDomains.length > 0) {
    whitelistWarning.textContent = `Invalid domains skipped: ${invalidDomains.join(
      ", "
    )}`;
    whitelistWarning.classList.remove("hidden");
  } else {
    whitelistWarning.textContent = "";
    whitelistWarning.classList.add("hidden");
  }
}
