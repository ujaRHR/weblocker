import { storage } from "../../../libs/storage.js";

export function showStatus() {
  storage.getItem("weblockerSettings", (settings) => {
    const s = settings || {};
    const extStatus = document.getElementById("extensionStatus");
    const ping1 = document.getElementById("ping1");
    const ping2 = document.getElementById("ping2");

    const isEnabled = s.enabled !== false;

    extStatus.textContent = isEnabled ? "Active" : "Inactive";
    extStatus.classList.toggle("text-green-700", isEnabled);
    extStatus.classList.toggle("text-red-700", !isEnabled);

    ping1.classList.toggle("bg-green-400", isEnabled);
    ping1.classList.toggle("bg-red-400", !isEnabled);

    ping2.classList.toggle("bg-green-500", isEnabled);
    ping2.classList.toggle("bg-red-500", !isEnabled);

    document.getElementById("blockedDomains").textContent = (
      s.blockedDomains || []
    ).length;

    document.getElementById("blockedKeywords").textContent = (
      s.blockedKeywords || []
    ).length;
  });
}
