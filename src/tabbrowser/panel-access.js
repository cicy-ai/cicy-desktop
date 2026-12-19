// Copyright 2026 CiCy AI
// SPDX-License-Identifier: Apache-2.0

// Matrix panels are private: they hold real accounts. One only opens when the
// user switched it on in 面板菜单 AND this desktop is signed in to the hub. Every
// way of opening a panel tab goes through TabManager.addTab, which asks here —
// the "+" menu, the startup restore, and agent / fleet tools alike.
const store = require("./panel-menu-store");

// URL of a panel tab → its matrix preset id, or "" for anything that isn't one.
function matrixIdForUrl(value, panelBase) {
  let u;
  try { u = new URL(String(value || "")); } catch { return ""; }
  let id = "";
  if (u.protocol === "cicyui:" && u.hostname === "panel") id = u.searchParams.get("preset") || "";
  else {
    let base;
    try { base = new URL(panelBase); } catch { return ""; }
    if (u.origin !== base.origin || !u.pathname.startsWith(base.pathname)) return "";
    id = u.pathname.slice(base.pathname.length).replace(/\.html$/, "").replace(/\/+$/, "");
  }
  return store.isMatrix(id) ? id : "";
}

// → "" (may open) | "disabled" | "login"
function blockReason(id, loggedIn = () => !!require("../backends/hub-client").status().loggedIn) {
  if (!store.isMatrix(id)) return "";
  if (!store.isEnabled(id)) return "disabled";
  return loggedIn() ? "" : "login";
}

function blockMessage(id, reason) {
  const name = store.titleFor(id) || id;
  return reason === "login"
    ? `「${name}」需要先登录 CiCy Hub 才能打开`
    : `「${name}」未启用,请在 头像 → 面板菜单 中开启`;
}

module.exports = { matrixIdForUrl, blockReason, blockMessage };
