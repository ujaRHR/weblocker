/* Date: May 31, 2025
 * Author: Reajul Hasan Raju
 * Helper: To import backup data from .json file
 * Source: https://github.com/ujaRHR/weblocker
 */

import { showToast } from "../../libs/toast.js";
import { saveSettings } from "../configs/saveSettings.js";
import { loadSettings } from "../configs/loadSettings.js";
import { updateUI } from "../ui/updateUI.js";

export function importConfigs(settings) {
  const fileInput = document.getElementById("fileInput");
  fileInput.value = "";
  fileInput.onchange = function (e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (event) {
      try {
        const imported = JSON.parse(event.target.result);
        if (!imported || typeof imported !== "object") {
          throw new Error("Invalid format");
        }

        const validSettings = {
          enabled: typeof imported.enabled === "boolean" ? imported.enabled : settings.enabled,
          redirectUrl: typeof imported.redirectUrl === "string" ? imported.redirectUrl : settings.redirectUrl,
          redirectType: ["default", "custom"].includes(imported.redirectType) ? imported.redirectType : settings.redirectType,
          blockMode: ["smart", "strict"].includes(imported.blockMode) ? imported.blockMode : settings.blockMode,
          blockedDomains: Array.isArray(imported.blockedDomains) ? imported.blockedDomains.filter((d) => typeof d === "string") : settings.blockedDomains,
          blockedKeywords: Array.isArray(imported.blockedKeywords) ? imported.blockedKeywords.filter((k) => typeof k === "string") : settings.blockedKeywords,
          whitelistedDomains: Array.isArray(imported.whitelistedDomains) ? imported.whitelistedDomains.filter((w) => typeof w === "string") : settings.whitelistedDomains,
        };

        saveSettings(validSettings);
        loadSettings((loadedSettings) => {
          Object.assign(settings, loadedSettings);
          updateUI(loadedSettings);
        });

        showToast(
          "Settings Imported",
          "Your settings have been imported successfully.",
          "success"
        );
        setTimeout(() => location.reload(), 1200);
      } catch (error) {
        showToast(
          "Import Error",
          "Failed to import settings. Please check the file format.",
          "error"
        );
      }
    };
    reader.readAsText(file);
  };
  fileInput.click();
}
