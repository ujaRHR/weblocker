/* Date: June 06, 2025
 * Author: Reajul Hasan Raju
 * Library: To store stats of recent/most visited websites
 * Source: https://github.com/ujaRHR/weblocker
 */

import { storage } from "./storage.js";

const MAX_DOMAIN_STATS = 100;

function getDomainFromUrl(url) {
  try {
    const parsed = new URL(url);
    if (!["http:", "https:"].includes(parsed.protocol)) return null;
    return parsed.hostname.toLowerCase();
  } catch {
    return null;
  }
}

function updateStats(domain, timeSpent) {
  if (!domain || timeSpent <= 0) return;
  storage.getItem("domainStats", (res) => {
    const stats = res || {};
    stats[domain] = (stats[domain] || 0) + timeSpent;

    const entries = Object.entries(stats);
    let finalStats = stats;
    if (entries.length > MAX_DOMAIN_STATS) {
      finalStats = Object.fromEntries(
        entries.sort(([, a], [, b]) => b - a).slice(0, MAX_DOMAIN_STATS)
      );
    }

    storage.setItem("domainStats", finalStats, () => {});
  });
}

function flushAndSetSession(newDomain, callback) {
  chrome.storage.local.get(["_activeSession"], (result) => {
    const session = result._activeSession;
    const now = Date.now();

    if (session && session.domain && session.start) {
      const duration = Math.floor((now - session.start) / 1000);
      if (duration > 0) {
        updateStats(session.domain, duration);
      }
    }

    const nextSession = newDomain ? { domain: newDomain, start: now } : null;
    chrome.storage.local.set({ _activeSession: nextSession }, () => {
      if (callback) callback();
    });
  });
}

function handleTabChange(activeInfo) {
  chrome.tabs.get(activeInfo.tabId, (tab) => {
    if (chrome.runtime.lastError || !tab || !tab.url) {
      flushAndSetSession(null);
      return;
    }
    const domain = getDomainFromUrl(tab.url);
    flushAndSetSession(domain);
  });
}

function handleWindowBlur() {
  flushAndSetSession(null);
}

// Browser Tab Listeners
chrome.tabs.onActivated.addListener(handleTabChange);

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (tab.active && changeInfo.status === "complete") {
    handleTabChange({ tabId: tab.id });
  }
});

chrome.tabs.onRemoved.addListener(() => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]) {
      handleTabChange({ tabId: tabs[0].id });
    } else {
      flushAndSetSession(null);
    }
  });
});

chrome.windows.onFocusChanged.addListener((windowId) => {
  if (windowId === chrome.windows.WINDOW_ID_NONE) {
    handleWindowBlur();
  } else {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) handleTabChange({ tabId: tabs[0].id });
    });
  }
});

chrome.runtime.onStartup.addListener(() => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]) handleTabChange({ tabId: tabs[0].id });
  });
});
