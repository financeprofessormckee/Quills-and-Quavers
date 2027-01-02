"use strict";

// Run: node tests/history-tests.cjs
// Checks that the page's "← Back" and the browser's Back and Forward agree, with a
// stand-in for the page and a small working copy of the browser's history.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");

// Answers any property, call or assignment; only the parts below matter here.
const anything = new Proxy(function () {}, {
  get: (t, key) => (key === Symbol.toPrimitive ? () => "" : key === Symbol.iterator ? undefined : anything),
  apply: () => anything,
  set: () => true,
});

// Opens the app on piece "a", in a repertoire of three.
function open() {
  const listeners = {};
  const document = { activeElement: null, querySelector: () => anything, createElement: () => anything, createTextNode: () => anything, addEventListener() {} };
  const element = () => {
    const own = { focus() { document.activeElement = own; }, addEventListener() {} };
    return own;
  };
  const back = element();
  const title = element();
  document.getElementById = (id) => ({ "back-btn": back, "piece-title": title }[id] || anything);

  const entries = [];
  let at = 0;
  const go = (step) => {
    if (!entries[at + step]) return;
    at += step;
    listeners.popstate({ state: entries[at] });
  };
  const history = {
    get state() { return entries[at]; },
    replaceState(state) { entries[at] = state; },
    pushState(state) { at += 1; entries.splice(at, Infinity, state); },
    back: () => go(-1),
    forward: () => go(1),
  };
  const pieces = ["a", "b", "c"].map((id) => ({ id, title: id, composerId: "x", abc: "K:C\n" }));
  const window = {
    HARPSICHORD_PIECES: pieces, history, ABCJS: { renderAbc: () => [] },
    addEventListener(type, run) { listeners[type] = run; },
  };
  const app = vm.createContext({ window, document, console, URLSearchParams, location: { search: "?piece=a", pathname: "/" } });
  vm.runInContext(source, app);

  return {
    history, back, title, document,
    shown: () => vm.runInContext("current.id", app),
    open: (id) => app.show(pieces.find((p) => p.id === id), { pushHistory: true }),
    pressBack() { back.focus(); app.goBack(); },
  };
}

test("the page's Back is offered only when there is a piece to go back to", () => {
  const page = open();
  assert.equal(page.back.hidden, true);
  page.open("b");
  assert.equal(page.back.hidden, false);
  page.history.back();
  assert.equal(page.shown(), "a");
  assert.equal(page.back.hidden, true, "Back is offered on the first piece, where it does nothing");
  page.history.forward();
  assert.equal(page.shown(), "b");
  assert.equal(page.back.hidden, false);
});

test("the browser's Back carries on from where the page's Back left off", () => {
  const page = open();
  page.open("b");
  page.open("c");
  page.pressBack();
  assert.equal(page.shown(), "b");
  page.history.back();
  assert.equal(page.shown(), "a");
  page.history.forward();
  page.history.forward();
  assert.equal(page.shown(), "c");
});

test("opening a piece after going back starts a new path", () => {
  const page = open();
  page.open("b");
  page.pressBack();
  page.open("c");
  page.history.forward();
  assert.equal(page.shown(), "c");
  page.pressBack();
  assert.equal(page.shown(), "a");
});

test("focus moves to the title only when the focused Back button disappears", () => {
  const page = open();
  page.open("b");
  page.open("c");
  page.pressBack();
  assert.equal(page.document.activeElement, page.back);
  page.pressBack();
  assert.equal(page.document.activeElement, page.title);

  page.open("b");
  page.document.activeElement = null;
  page.history.back();
  assert.equal(page.document.activeElement, null, "the browser's Back moved focus");
});
