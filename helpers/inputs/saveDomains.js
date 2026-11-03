/* Date: June 03, 2025
 * Author: Reajul Hasan Raju
 * Helper: To save inserted domains into chrome extension's local storage
 * Source: https://github.com/ujaRHR/weblocker
 */

import { isValidDomain } from "../../libs/domainValidator.js";
import { saveSettings } from "../configs/saveSettings.js";

export function saveDomains(settings) {
  const value = document.getElementById("blockedDomains").value || "";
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

  settings.blockedDomains = [...new Set(validDomains)];
  saveSettings(settings);

  const domainsWarning = document.getElementById("domainsWarning");
  if (invalidDomains.length > 0) {
    domainsWarning.textContent = `Invalid domains skipped: ${invalidDomains.join(
      ", "
    )}`;
    domainsWarning.classList.remove("hidden");
  } else {
    domainsWarning.textContent = "";
    domainsWarning.classList.add("hidden");
  }
}
