// Copyright 2026 CiCy AI
// SPDX-License-Identifier: Apache-2.0

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const store = require("../src/tabbrowser/panel-menu-store");
const { PAGES } = require("../src/tabbrowser/panel-page-router");
const { matrixIdForUrl, blockReason } = require("../src/tabbrowser/panel-access");

const BASE = "https://desktop.cicy-ai.com/panel/";

test("every matrix page is opt-in", () => {
  for (const id of Object.keys(PAGES)) assert.ok(store.isMatrix(id), id);
  assert.ok(!store.isMatrix("blank"));
});

test("matrix tabs are recognised by URL, everything else is left alone", () => {
  assert.equal(matrixIdForUrl(BASE + "telegram-matrix?t=1&team=xs-1", BASE), "telegram-matrix");
  assert.equal(matrixIdForUrl(BASE + "facebook-matrix.html", BASE), "facebook-matrix");
  assert.equal(matrixIdForUrl("cicyui://panel/x?preset=tiktok-matrix", BASE), "tiktok-matrix");
  for (const u of [BASE + "split-panel?t=1", "https://desktop.cicy-ai.com/", "https://x.com/panel/telegram-matrix", "", "nonsense"])
    assert.equal(matrixIdForUrl(u, BASE), "", u);
});

test("a matrix needs both the switch and a login", (t) => {
  let on = false;
  t.mock.method(store, "isEnabled", () => on);
  assert.equal(blockReason("telegram-matrix", () => true), "disabled");
  on = true;
  assert.equal(blockReason("telegram-matrix", () => false), "login");
  assert.equal(blockReason("telegram-matrix", () => true), "");
  assert.equal(blockReason("blank", () => false), "");
});

test("the gate sits in addTab, so no opener can skip it", () => {
  const src = fs.readFileSync(path.join(__dirname, "..", "src", "tools", "tab-browser-tools.js"), "utf8");
  const addTab = src.slice(src.indexOf("  addTab(url, opts = {}) {"));
  const gate = addTab.indexOf("panelAccess.blockReason(matrix)");
  assert.ok(gate > 0 && gate < addTab.indexOf("new BrowserView("));
});
